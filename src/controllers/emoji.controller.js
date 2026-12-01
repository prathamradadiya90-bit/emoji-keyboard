import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { EmojiService } from '../services/emoji.service.js';

export class EmojiController {
  static getAllOrSearch = asyncHandler(async (req, res) => {
    const { q } = req.query;
    const results = EmojiService.search(q);
    return ApiResponse.success(res, results, 'Emojis fetched successfully');
  });

  static getById = asyncHandler(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const result = EmojiService.getById(id);
    return ApiResponse.success(res, result, 'Emoji retrieved successfully');
  });

  static create = asyncHandler(async (req, res) => {
    const { emoji, name, keywords } = req.body;
    const created = EmojiService.create({ emoji, name, keywords });
    return ApiResponse.created(res, created, 'Emoji created successfully');
  });
}

export default EmojiController;
