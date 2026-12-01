import { Op } from 'sequelize';
import { Category, KeyboardTheme } from '../models/index.js';
import { ApiError } from '../utils/apiError.js';

const fetchActiveCategories = (extraWhere = {}) =>
  Category.findAll({
    where: { isActive: true, ...extraWhere },
    order: [['order', 'ASC'], ['name', 'ASC']],
    attributes: { exclude: ['deletedAt'] },
  });

const fetchActiveThemes = (extraWhere = {}) =>
  KeyboardTheme.findAll({
    where: { isActive: true, ...extraWhere },
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'icon'],
        where: { isActive: true },
      },
    ],
    order: [['order', 'ASC'], ['name', 'ASC']],
    attributes: { exclude: ['deletedAt', 'isActive'] },
  });

const fetchRemovedThemeIds = async (sinceDate, deactivatedCategoryIds) => {
  const orConditions = [
    { deletedAt: { [Op.gt]: sinceDate } },
    { isActive: false, updatedAt: { [Op.gt]: sinceDate } },
  ];

  if (deactivatedCategoryIds.length > 0) {
    orConditions.push({ categoryId: { [Op.in]: deactivatedCategoryIds } });
  }

  const rows = await KeyboardTheme.findAll({
    paranoid: false,
    attributes: ['id'],
    where: { [Op.or]: orConditions },
  });

  return rows.map((r) => r.id);
};

export class SyncService {
  /**
   * Parse and validate an ISO 8601 timestamp string
   * @param {string} timestamp
   * @returns {Date}
   */
  static parseTimestamp(timestamp) {
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) {
      throw ApiError.badRequest('Invalid "timestamp" parameter. Expected a valid ISO 8601 date string.');
    }
    return parsed;
  }

  /**
   * Get the latest modification timestamp across categories and keyboard themes
   * @returns {Promise<Date|null>}
   */
  static async getLastModifiedAt() {
    const [catUpdated, catDeleted, themeUpdated, themeDeleted] = await Promise.all([
      Category.max('updatedAt', { paranoid: false }),
      Category.max('deletedAt', { paranoid: false }),
      KeyboardTheme.max('updatedAt', { paranoid: false }),
      KeyboardTheme.max('deletedAt', { paranoid: false }),
    ]);

    const timestamps = [catUpdated, catDeleted, themeUpdated, themeDeleted]
      .filter(Boolean)
      .map((d) => new Date(d).getTime());

    return timestamps.length > 0 ? new Date(Math.max(...timestamps)) : null;
  }

  /**
   * Lightweight check to see if any admin changes occurred after `timestamp`
   * @param {string} [timestamp]
   */
  static async getStatus(timestamp) {
    const syncedAt = new Date().toISOString();
    const lastUpdatedAt = await SyncService.getLastModifiedAt();

    if (!timestamp) {
      return {
        hasChanges: true,
        lastUpdatedAt: lastUpdatedAt ? lastUpdatedAt.toISOString() : null,
        syncedAt,
      };
    }

    const sinceDate = SyncService.parseTimestamp(timestamp);
    const hasChanges = lastUpdatedAt ? lastUpdatedAt.getTime() > sinceDate.getTime() : false;

    return {
      hasChanges,
      lastUpdatedAt: lastUpdatedAt ? lastUpdatedAt.toISOString() : null,
      syncedAt,
    };
  }

  /**
   * Fetch full data (initial sync) or only changed/deleted records since `timestamp`
   * @param {string} [timestamp]
   */
  static async getDelta(timestamp) {
    const syncedAt = new Date().toISOString();

    if (!timestamp) {
      const [categories, themes] = await Promise.all([
        fetchActiveCategories(),
        fetchActiveThemes(),
      ]);

      return {
        isFullSync: true,
        hasChanges: true,
        syncedAt,
        categories,
        themes,
        deletedCategoryIds: [],
        deletedThemeIds: [],
      };
    }

    const sinceDate = SyncService.parseTimestamp(timestamp);
    const updatedFilter = { updatedAt: { [Op.gt]: sinceDate } };

    const [categories, themes, deletedCategoryIds] = await Promise.all([
      fetchActiveCategories(updatedFilter),
      fetchActiveThemes(updatedFilter),
      Category.findAll({
        paranoid: false,
        attributes: ['id'],
        where: {
          [Op.or]: [
            { deletedAt: { [Op.gt]: sinceDate } },
            { isActive: false, updatedAt: { [Op.gt]: sinceDate } },
          ],
        },
      }).then((rows) => rows.map((r) => r.id)),
    ]);

    const deletedThemeIds = await fetchRemovedThemeIds(sinceDate, deletedCategoryIds);

    const hasChanges =
      categories.length > 0 ||
      themes.length > 0 ||
      deletedCategoryIds.length > 0 ||
      deletedThemeIds.length > 0;

    return {
      isFullSync: false,
      hasChanges,
      syncedAt,
      categories,
      themes,
      deletedCategoryIds,
      deletedThemeIds,
    };
  }
}

export default SyncService;
