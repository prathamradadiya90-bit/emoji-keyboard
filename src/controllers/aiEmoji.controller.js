import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { parsePositiveInt } from '../middlewares/validate.js';
import { AiEmojiService } from '../services/aiEmoji.service.js';

export class AiEmojiController {
  static createTextEmoji = asyncHandler(async (req, res) => {
    const uid = req.body.uid || req.body.UID;
    const message = req.body.message || req.body.prompt;
    const { style = 1, isPrivate = true } = req.body;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!message || String(message).trim() === '') {
      throw ApiError.badRequest('"message" is required');
    }

    const emoji = await AiEmojiService.createTextEmoji({
      uid,
      message,
      style,
      isPrivate,
    });

    return ApiResponse.created(res, emoji, 'AI emoji created successfully');
  });

  static createFaceEmoji = asyncHandler(async (req, res) => {
    const uid = req.body?.uid || req.body?.UID;
    const isPrivate = req.body?.isPrivate ?? true;
    const file = req.file || (Array.isArray(req.files) ? req.files[0] : null);

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!file || !file.buffer) {
      throw ApiError.badRequest('An image file is required');
    }

    const emoji = await AiEmojiService.createFaceEmoji({
      uid,
      fileBuffer: file.buffer,
      mimeType: file.mimetype,
      isPrivate,
    });

    return ApiResponse.created(res, emoji, 'Face emoji created successfully');
  });

  static createFluxEmoji = asyncHandler(async (req, res) => {
    const uid = req.body.uid || req.body.UID;
    const prompt = req.body.prompt || req.body.message;
    const { isPrivate = true } = req.body;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!prompt || String(prompt).trim() === '') {
      throw ApiError.badRequest('"prompt" is required');
    }

    const emoji = await AiEmojiService.createFluxEmoji({
      uid,
      prompt,
      isPrivate,
    });

    return ApiResponse.created(res, emoji, 'Flux emoji created successfully');
  });

  static getUserEmojis = asyncHandler(async (req, res) => {
    const { uid } = req.params;
    if (!uid || uid.trim() === '') {
      throw ApiError.badRequest('"uid" parameter is required');
    }

    const result = await AiEmojiService.getUserEmojis(uid, req.query);
    return ApiResponse.success(res, result, 'User AI emojis fetched successfully');
  });

  static getPublicEmojis = asyncHandler(async (req, res) => {
    const result = await AiEmojiService.getPublicEmojis(req.query);
    return ApiResponse.success(res, result, 'Public AI emojis fetched successfully');
  });

  static toggleFavorite = asyncHandler(async (req, res) => {
    const uid = req.body.uid || req.body.UID;
    const aiEmojiId = parsePositiveInt(req.body.aiEmojiId ?? req.body.emojiId);
    const { isFavorite = true } = req.body;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!aiEmojiId) {
      throw ApiError.badRequest('Valid "aiEmojiId" is required');
    }

    const result = await AiEmojiService.toggleFavorite({
      uid,
      aiEmojiId,
      isFavorite,
    });

    return ApiResponse.success(res, result, 'Favorite status updated successfully');
  });

  static getFavorites = asyncHandler(async (req, res) => {
    const { uid } = req.params;
    if (!uid || uid.trim() === '') {
      throw ApiError.badRequest('"uid" parameter is required');
    }

    const result = await AiEmojiService.getFavorites(uid, req.query);
    return ApiResponse.success(res, result, 'Favorite AI emojis fetched successfully');
  });

  static updatePrivacy = asyncHandler(async (req, res) => {
    const uid = req.body.uid || req.body.UID;
    const aiEmojiId = parsePositiveInt(req.body.aiEmojiId ?? req.body.emojiId);
    const { isPrivate } = req.body;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!aiEmojiId) {
      throw ApiError.badRequest('Valid "aiEmojiId" is required');
    }
    if (isPrivate === undefined) {
      throw ApiError.badRequest('"isPrivate" is required');
    }

    const result = await AiEmojiService.updatePrivacy({
      uid,
      aiEmojiId,
      isPrivate,
    });

    return ApiResponse.success(res, result, 'Emoji privacy updated successfully');
  });

  static updateUid = asyncHandler(async (req, res) => {
    const { oldUid, newUid } = req.body;
    const result = await AiEmojiService.updateUid({ oldUid, newUid });
    return ApiResponse.success(res, result, 'UID updated successfully');
  });

  static deleteEmoji = asyncHandler(async (req, res) => {
    const aiEmojiId = parsePositiveInt(req.params.id);
    const uid = req.body?.uid || req.body?.UID || req.query?.uid;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }

    const result = await AiEmojiService.deleteEmoji({ uid, aiEmojiId });
    return ApiResponse.success(res, result, 'AI emoji deleted successfully');
  });

  static savePackage = asyncHandler(async (req, res) => {
    const uid = req.body.uid || req.body.UID;
    const { packageName } = req.body;

    if (!uid || String(uid).trim() === '') {
      throw ApiError.badRequest('"uid" is required');
    }
    if (!packageName || String(packageName).trim() === '') {
      throw ApiError.badRequest('"packageName" is required');
    }

    const result = await AiEmojiService.savePackage({ uid, packageName });
    return ApiResponse.created(res, result, 'Emoji package saved successfully');
  });

  static getPackages = asyncHandler(async (req, res) => {
    const { uid } = req.params;
    if (!uid || uid.trim() === '') {
      throw ApiError.badRequest('"uid" parameter is required');
    }

    const result = await AiEmojiService.getPackages(uid);
    return ApiResponse.success(res, result, 'Saved emoji packages fetched successfully');
  });
}

export default AiEmojiController;
