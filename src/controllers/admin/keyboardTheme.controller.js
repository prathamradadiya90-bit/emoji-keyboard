import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { ApiError } from '../../utils/apiError.js';
import { KeyboardThemeService } from '../../services/keyboardTheme.service.js';

export class AdminKeyboardThemeController {
  /**
   * POST /admin/keyboard-themes - Create a new keyboard theme
   */
  static create = asyncHandler(async (req, res) => {
    const { name, thumbnailUrl, backgroundUrl, config, categoryId, order, isActive } = req.body;
    const theme = await KeyboardThemeService.create({
      name,
      thumbnailUrl,
      backgroundUrl,
      config,
      categoryId,
      order,
      isActive,
    });
    return ApiResponse.created(res, theme, 'Keyboard theme created successfully');
  });

  /**
   * GET /admin/keyboard-themes - Get all keyboard themes (with pagination, search, filter)
   */
  static getAll = asyncHandler(async (req, res) => {
    const { page, limit, search, categoryId } = req.query;
    const result = await KeyboardThemeService.getAll({
      page,
      limit,
      search,
      categoryId,
      includeInactive: true,
    });
    return ApiResponse.success(res, result, 'Keyboard themes fetched successfully');
  });

  /**
   * GET /admin/keyboard-themes/:id - Get a single keyboard theme
   */
  static getById = asyncHandler(async (req, res) => {
    const theme = await KeyboardThemeService.getById(parseInt(req.params.id, 10));
    return ApiResponse.success(res, theme, 'Keyboard theme retrieved successfully');
  });

  /**
   * PUT /admin/keyboard-themes/:id - Update a keyboard theme
   */
  static update = asyncHandler(async (req, res) => {
    const { name, thumbnailUrl, backgroundUrl, config, categoryId, order, isActive } = req.body;
    const theme = await KeyboardThemeService.update(parseInt(req.params.id, 10), {
      name,
      thumbnailUrl,
      backgroundUrl,
      config,
      categoryId,
      order,
      isActive,
    });
    return ApiResponse.success(res, theme, 'Keyboard theme updated successfully');
  });

  /**
   * DELETE /admin/keyboard-themes/:id - Delete a keyboard theme
   */
  static delete = asyncHandler(async (req, res) => {
    const result = await KeyboardThemeService.delete(parseInt(req.params.id, 10));
    return ApiResponse.success(res, result, 'Keyboard theme deleted successfully');
  });

  /**
   * POST /admin/keyboard-themes/bulk - Bulk create keyboard themes
   */
  static bulkCreate = asyncHandler(async (req, res) => {
    const { themes } = req.body || {};

    if (!Array.isArray(themes) || themes.length === 0) {
      throw ApiError.badRequest('Request body must contain a non-empty "themes" array');
    }

    const created = await KeyboardThemeService.bulkCreate(themes);
    return ApiResponse.created(res, created, `${created.length} keyboard theme(s) created successfully`);
  });
}

export default AdminKeyboardThemeController;
