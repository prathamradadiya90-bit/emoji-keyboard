import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { KeyboardThemeService } from '../../services/keyboardTheme.service.js';

export class PublicKeyboardThemeController {
  /**
   * GET /public/keyboard-themes/search?q=keyword - Search keyboard themes
   */
  static search = asyncHandler(async (req, res) => {
    const { q } = req.query;
    const results = await KeyboardThemeService.searchPublic(q);
    return ApiResponse.success(res, results, 'Search results fetched successfully');
  });
}

export default PublicKeyboardThemeController;
