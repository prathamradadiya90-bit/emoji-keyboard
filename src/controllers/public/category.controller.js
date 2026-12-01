import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { CategoryService } from '../../services/category.service.js';
import { KeyboardThemeService } from '../../services/keyboardTheme.service.js';

export class PublicCategoryController {
  /**
   * GET /public/categories - Get all active categories
   */
  static getAll = asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, search } = req.query;
    const result = await CategoryService.getAll({
      page,
      limit,
      search,
      includeInactive: false,
    });
    return ApiResponse.success(res, result, 'Categories fetched successfully');
  });

  /**
   * GET /public/categories/:id - Get a single active category
   */
  static getById = asyncHandler(async (req, res) => {
    const category = await CategoryService.getById(parseInt(req.params.id, 10), {
      includeInactive: false,
    });
    return ApiResponse.success(res, category, 'Category retrieved successfully');
  });

  /**
   * GET /public/categories/with-themes - Get all active categories with their themes
   */
  static getAllWithThemes = asyncHandler(async (req, res) => {
    const categories = await CategoryService.getActiveWithThemes();
    return ApiResponse.success(res, categories, 'Categories with themes fetched successfully');
  });

  /**
   * GET /public/categories/:id/themes - Get themes for a specific category
   */
  static getThemesByCategory = asyncHandler(async (req, res) => {
    const result = await KeyboardThemeService.getByCategoryPublic(parseInt(req.params.id, 10));
    return ApiResponse.success(res, result, 'Keyboard themes fetched successfully');
  });
}

export default PublicCategoryController;
