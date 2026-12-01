import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { CategoryService } from '../../services/category.service.js';

export class AdminCategoryController {
  /**
   * POST /admin/categories - Create a new category
   */
  static create = asyncHandler(async (req, res) => {
    const { name, description, icon, order, isActive } = req.body;
    const category = await CategoryService.create({ name, description, icon, order, isActive });
    return ApiResponse.created(res, category, 'Category created successfully');
  });

  /**
   * GET /admin/categories - Get all categories (with pagination & search)
   */
  static getAll = asyncHandler(async (req, res) => {
    const { page, limit, search } = req.query;
    const result = await CategoryService.getAll({
      page,
      limit,
      search,
      includeInactive: true,
    });
    return ApiResponse.success(res, result, 'Categories fetched successfully');
  });

  /**
   * GET /admin/categories/:id - Get a single category
   */
  static getById = asyncHandler(async (req, res) => {
    const category = await CategoryService.getById(parseInt(req.params.id, 10));
    return ApiResponse.success(res, category, 'Category retrieved successfully');
  });

  /**
   * PUT /admin/categories/:id - Update a category
   */
  static update = asyncHandler(async (req, res) => {
    const { name, description, icon, order, isActive } = req.body;
    const category = await CategoryService.update(parseInt(req.params.id, 10), {
      name,
      description,
      icon,
      order,
      isActive,
    });
    return ApiResponse.success(res, category, 'Category updated successfully');
  });

  /**
   * DELETE /admin/categories/:id - Delete a category and its emojis
   */
  static delete = asyncHandler(async (req, res) => {
    const result = await CategoryService.delete(parseInt(req.params.id, 10));
    return ApiResponse.success(res, result, 'Category deleted successfully');
  });
}

export default AdminCategoryController;
