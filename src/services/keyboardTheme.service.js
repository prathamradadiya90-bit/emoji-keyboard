import { Op, cast, col, where as sqlWhere } from 'sequelize';
import { Category, KeyboardTheme } from '../models/index.js';
import { ApiError } from '../utils/apiError.js';
import { parsePositiveInt } from '../middlewares/validate.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const CATEGORY_INCLUDE = [
  { model: Category, as: 'category', attributes: ['id', 'name', 'icon'] },
];

/**
 * Build a case-insensitive search condition across theme name and JSONB config.
 * @param {string} search
 */
const buildSearchCondition = (search) => {
  const term = `%${String(search).trim()}%`;
  return {
    [Op.or]: [
      { name: { [Op.iLike]: term } },
      sqlWhere(cast(col('KeyboardTheme.config'), 'TEXT'), { [Op.iLike]: term }),
    ],
  };
};

export class KeyboardThemeService {
  /**
   * Create a new keyboard theme
   */
  static async create(data) {
    const categoryId = parsePositiveInt(data.categoryId);
    if (!categoryId) {
      throw ApiError.badRequest('Invalid categoryId: must be a positive integer');
    }

    const categoryExists = await Category.findByPk(categoryId);
    if (!categoryExists) {
      throw ApiError.notFound(`Category with ID "${categoryId}" not found`);
    }

    const theme = await KeyboardTheme.create({
      name: data.name,
      thumbnailUrl: data.thumbnailUrl || '',
      backgroundUrl: data.backgroundUrl || '',
      config: data.config || {},
      categoryId,
      order: data.order ?? 0,
      isActive: data.isActive ?? true,
    });

    await theme.reload({ include: CATEGORY_INCLUDE });
    return theme;
  }

  /**
   * Get all keyboard themes (admin - includes inactive)
   */
  static async getAll({ page, limit, search, categoryId, includeInactive = true } = {}) {
    const { page: safePage, limit: safeLimit, offset } = parsePagination({ page, limit }, 20, 100);
    const where = {};

    if (!includeInactive) {
      where.isActive = true;
    }

    if (categoryId !== undefined && categoryId !== '') {
      const parsedCatId = parsePositiveInt(categoryId);
      if (!parsedCatId) {
        throw ApiError.badRequest('Invalid categoryId query parameter');
      }
      where.categoryId = parsedCatId;
    }

    if (search && String(search).trim()) {
      Object.assign(where, buildSearchCondition(search));
    }

    const { rows: themes, count: total } = await KeyboardTheme.findAndCountAll({
      where,
      include: CATEGORY_INCLUDE,
      order: [['order', 'ASC'], ['name', 'ASC']],
      offset,
      limit: safeLimit,
    });

    return {
      themes,
      pagination: buildPaginationMeta(safePage, safeLimit, total),
    };
  }

  /**
   * Get a single keyboard theme by ID
   */
  static async getById(id) {
    const theme = await KeyboardTheme.findByPk(id, {
      include: CATEGORY_INCLUDE,
    });

    if (!theme) {
      throw ApiError.notFound(`Keyboard theme with ID "${id}" not found`);
    }

    return theme;
  }

  /**
   * Update a keyboard theme
   */
  static async update(id, data) {
    const theme = await KeyboardTheme.findByPk(id);
    if (!theme) {
      throw ApiError.notFound(`Keyboard theme with ID "${id}" not found`);
    }

    let nextCategoryId;
    if (data.categoryId !== undefined) {
      nextCategoryId = parsePositiveInt(data.categoryId);
      if (!nextCategoryId) {
        throw ApiError.badRequest('Invalid categoryId: must be a positive integer');
      }
      const categoryExists = await Category.findByPk(nextCategoryId);
      if (!categoryExists) {
        throw ApiError.notFound(`Category with ID "${nextCategoryId}" not found`);
      }
    }

    await theme.update({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl }),
      ...(data.backgroundUrl !== undefined && { backgroundUrl: data.backgroundUrl }),
      ...(data.config !== undefined && { config: data.config }),
      ...(nextCategoryId !== undefined && { categoryId: nextCategoryId }),
      ...(data.order !== undefined && { order: data.order }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    });

    await theme.reload({ include: CATEGORY_INCLUDE });
    return theme;
  }

  /**
   * Soft-delete a keyboard theme
   */
  static async delete(id) {
    const theme = await KeyboardTheme.findByPk(id);
    if (!theme) {
      throw ApiError.notFound(`Keyboard theme with ID "${id}" not found`);
    }

    const name = theme.name;
    await theme.destroy();

    return { deletedTheme: name };
  }

  /**
   * Bulk create keyboard themes
   */
  static async bulkCreate(themes) {
    const normalized = themes.map((item, idx) => {
      const catId = parsePositiveInt(item?.categoryId);
      if (!item?.name || !catId) {
        throw ApiError.badRequest(
          `Item at index ${idx} must include non-empty "name" and valid integer "categoryId"`
        );
      }
      return {
        name: item.name,
        thumbnailUrl: item.thumbnailUrl || '',
        backgroundUrl: item.backgroundUrl || '',
        config: item.config || {},
        categoryId: catId,
        order: item.order ?? 0,
        isActive: item.isActive ?? true,
      };
    });

    const categoryIds = [...new Set(normalized.map((t) => t.categoryId))];
    const existingCategories = await Category.findAll({
      where: { id: { [Op.in]: categoryIds } },
      attributes: ['id'],
    });

    if (existingCategories.length !== categoryIds.length) {
      const foundIds = new Set(existingCategories.map((c) => c.id));
      const missingIds = categoryIds.filter((id) => !foundIds.has(id));
      throw ApiError.badRequest(`Categories not found: ${missingIds.join(', ')}`);
    }

    return KeyboardTheme.bulkCreate(normalized, { validate: true });
  }

  /**
   * Get keyboard themes by category (public)
   */
  static async getByCategoryPublic(categoryId) {
    const category = await Category.findOne({
      where: { id: categoryId, isActive: true },
    });
    if (!category) {
      throw ApiError.notFound('Category not found or inactive');
    }

    const themes = await KeyboardTheme.findAll({
      where: { categoryId, isActive: true },
      order: [['order', 'ASC'], ['name', 'ASC']],
      attributes: { exclude: ['isActive', 'deletedAt'] },
    });

    return {
      category: {
        id: category.id,
        name: category.name,
        description: category.description,
        icon: category.icon,
      },
      themes,
    };
  }

  /**
   * Search keyboard themes (public)
   */
  static async searchPublic(query) {
    if (!query || !String(query).trim()) {
      return [];
    }

    return KeyboardTheme.findAll({
      where: {
        isActive: true,
        ...buildSearchCondition(query),
      },
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'icon'],
          where: { isActive: true },
        },
      ],
      order: [['order', 'ASC'], ['name', 'ASC']],
      attributes: { exclude: ['isActive', 'deletedAt'] },
    });
  }
}

export default KeyboardThemeService;
