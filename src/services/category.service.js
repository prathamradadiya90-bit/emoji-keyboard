import { Op, fn, col, cast } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Category, KeyboardTheme } from '../models/index.js';
import { ApiError } from '../utils/apiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const themeCountAttribute = [cast(fn('COUNT', col('themes.id')), 'INTEGER'), 'themeCount'];

export class CategoryService {
  /**
   * Create a new category
   */
  static async create(data) {
    const name = String(data.name || '').trim();
    const existing = await Category.findOne({ where: { name } });
    if (existing) {
      throw ApiError.conflict(`Category "${name}" already exists`);
    }

    return Category.create({
      name,
      description: data.description || '',
      icon: data.icon || '',
      order: data.order ?? 0,
      isActive: data.isActive ?? true,
    });
  }

  /**
   * Get all categories with pagination and theme counts
   */
  static async getAll({ page, limit, search, includeInactive = true } = {}) {
    const { page: safePage, limit: safeLimit, offset } = parsePagination({ page, limit }, 20, 100);
    const where = {};

    if (!includeInactive) {
      where.isActive = true;
    }

    if (search && String(search).trim()) {
      where.name = { [Op.iLike]: `%${String(search).trim()}%` };
    }

    const { rows: categories, count } = await Category.findAndCountAll({
      where,
      include: [
        {
          model: KeyboardTheme,
          as: 'themes',
          attributes: [],
        },
      ],
      attributes: {
        include: [themeCountAttribute],
      },
      group: ['Category.id'],
      order: [['order', 'ASC'], ['name', 'ASC']],
      offset,
      limit: safeLimit,
      subQuery: false,
    });

    const total = Array.isArray(count) ? count.length : count;

    return {
      categories,
      pagination: buildPaginationMeta(safePage, safeLimit, total),
    };
  }

  /**
   * Get a single category by ID
   */
  static async getById(id, { includeInactive = true } = {}) {
    const where = { id };
    if (!includeInactive) {
      where.isActive = true;
    }

    const category = await Category.findOne({
      where,
      include: [
        {
          model: KeyboardTheme,
          as: 'themes',
          attributes: [],
        },
      ],
      attributes: {
        include: [themeCountAttribute],
      },
      group: ['Category.id'],
      subQuery: false,
    });

    if (!category) {
      throw ApiError.notFound(`Category with ID "${id}" not found`);
    }

    return category;
  }

  /**
   * Update a category
   */
  static async update(id, data) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw ApiError.notFound(`Category with ID "${id}" not found`);
    }

    const nextName = data.name !== undefined ? String(data.name).trim() : undefined;
    if (nextName && nextName !== category.name) {
      const existing = await Category.findOne({
        where: { name: nextName, id: { [Op.ne]: id } },
      });
      if (existing) {
        throw ApiError.conflict(`Category "${nextName}" already exists`);
      }
    }

    await category.update({
      ...(nextName !== undefined && { name: nextName }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.icon !== undefined && { icon: data.icon }),
      ...(data.order !== undefined && { order: data.order }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    });

    return category;
  }

  /**
   * Soft-delete a category and all its keyboard themes atomically
   */
  static async delete(id) {
    const category = await Category.findByPk(id);
    if (!category) {
      throw ApiError.notFound(`Category with ID "${id}" not found`);
    }

    const categoryName = category.name;
    const deletedThemeCount = await sequelize.transaction(async (transaction) => {
      const count = await KeyboardTheme.destroy({
        where: { categoryId: id },
        transaction,
      });
      await category.destroy({ transaction });
      return count;
    });

    return {
      deletedCategory: categoryName,
      deletedThemes: deletedThemeCount,
    };
  }

  /**
   * Get active categories with their active keyboard themes (public)
   */
  static async getActiveWithThemes() {
    return Category.findAll({
      where: { isActive: true },
      include: [
        {
          model: KeyboardTheme,
          as: 'themes',
          where: { isActive: true },
          required: false,
          attributes: { exclude: ['isActive', 'deletedAt'] },
        },
      ],
      attributes: { exclude: ['deletedAt'] },
      order: [
        ['order', 'ASC'],
        ['name', 'ASC'],
        [{ model: KeyboardTheme, as: 'themes' }, 'order', 'ASC'],
        [{ model: KeyboardTheme, as: 'themes' }, 'name', 'ASC'],
      ],
    });
  }
}

export default CategoryService;
