import Replicate from 'replicate';
import { Op } from 'sequelize';
import { config } from '../config/env.js';
import { sequelize } from '../config/database.js';
import {
  AiEmoji,
  FavAiEmoji,
  ApiCallCount,
  AiEmojiPackage,
} from '../models/index.js';
import { ApiError } from '../utils/apiError.js';
import { logger } from '../utils/logger.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import {
  uploadImageBuffer,
  uploadImageFromUrl,
  deleteImageFromS3,
} from '../utils/s3Storage.js';

const STYLE_MAP = {
  1: 'Emoji',
  2: 'Sticker',
  3: 'Bufo',
};

const parseBoolean = (value, defaultValue = true) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return defaultValue;
};

const getReplicateClient = () => {
  if (!config.REPLICATE_API_TOKEN) {
    throw ApiError.internal('Replicate API token is not configured');
  }
  return new Replicate({ auth: config.REPLICATE_API_TOKEN });
};

const extractReplicateUrl = (output) => {
  const item = Array.isArray(output) ? output[0] : output;
  if (!item) return null;
  if (typeof item === 'string') return item;
  if (typeof item.url === 'string') return item.url;
  if (typeof item.url === 'function') {
    const urlResult = item.url();
    return typeof urlResult === 'string' ? urlResult : urlResult?.href || null;
  }
  if (typeof item.href === 'string') return item.href;
  return null;
};

export class AiEmojiService {
  /**
   * Remove background from a generated image using Replicate, falling back to the original URL on failure.
   * @param {string} imageUrl
   * @returns {Promise<string>}
   */
  static async removeBackground(imageUrl) {
    if (!config.REPLICATE_REMOVE_BACKGROUND_MODEL) {
      return imageUrl;
    }

    try {
      const replicate = getReplicateClient();
      const output = await replicate.run(config.REPLICATE_REMOVE_BACKGROUND_MODEL, {
        input: {
          image: imageUrl,
          format: 'png',
          reverse: false,
          threshold: 0,
          background_type: 'rgba',
        },
      });
      return extractReplicateUrl(output) || imageUrl;
    } catch (error) {
      logger.warn(`Background removal failed, using original image: ${error.message}`);
      return imageUrl;
    }
  }

  /**
   * Increment or initialize the API call counter for a user UID.
   * @param {string} uid
   */
  static async incrementApiCallCount(uid) {
    const existing = await ApiCallCount.findOne({ where: { uid } });
    if (existing) {
      existing.apiCallCount += 1;
      await existing.save();
    } else {
      await ApiCallCount.create({ uid, apiCallCount: 1 });
    }
  }

  /**
   * Generate an AI emoji from a text prompt (supports Emoji, Sticker, and Bufo styles).
   * @param {{ uid: string, message: string, style?: number|string, isPrivate?: boolean|string }} params
   */
  static async createTextEmoji({ uid, message, style = 1, isPrivate = true }) {
    const cleanUid = String(uid).trim();
    const cleanMessage = String(message).trim();
    const numericStyle = Number(style);

    if (!STYLE_MAP[numericStyle]) {
      throw ApiError.badRequest('Invalid style. Allowed values: 1 (Emoji), 2 (Sticker), 3 (Bufo)');
    }

    const replicate = getReplicateClient();
    let rawOutput;

    if (numericStyle === 1) {
      if (!config.REPLICATE_MODEL) {
        throw ApiError.internal('REPLICATE_MODEL is not configured');
      }
      rawOutput = await replicate.run(config.REPLICATE_MODEL, {
        input: {
          width: 768,
          height: 768,
          prompt: `A TOK emoji of ${cleanMessage} Cute. 3D lighting. no cast shadows. white background.`,
          refine: 'no_refiner',
          scheduler: 'K_EULER',
          lora_scale: 0.6,
          num_outputs: 1,
          guidance_scale: 7.5,
          apply_watermark: false,
          high_noise_frac: 0.8,
          negative_prompt: '',
          prompt_strength: 0.8,
          num_inference_steps: 50,
        },
      });
    } else {
      if (!config.REPLICATE_STICKER_MAKER_MODEL) {
        throw ApiError.internal('REPLICATE_STICKER_MAKER_MODEL is not configured');
      }
      rawOutput = await replicate.run(config.REPLICATE_STICKER_MAKER_MODEL, {
        input: {
          steps: 17,
          width: 768,
          height: 768,
          prompt: cleanMessage,
          output_format: 'webp',
          output_quality: 100,
          negative_prompt: '',
          number_of_images: 1,
        },
      });
    }

    const generatedUrl = extractReplicateUrl(rawOutput);
    if (!generatedUrl) {
      throw ApiError.internal('AI model did not return a valid image URL');
    }

    const transparentUrl = await AiEmojiService.removeBackground(generatedUrl);
    const uploaded = await uploadImageFromUrl(transparentUrl, 'AI');

    const emoji = await AiEmoji.create({
      uid: cleanUid,
      title: cleanMessage,
      name: uploaded.imageName,
      image: uploaded.imageName,
      categoryId: 1,
      categoryName: 'AI',
      type: 'AIGenerated',
      isPrivate: parseBoolean(isPrivate, true),
      style: STYLE_MAP[numericStyle],
    });

    await AiEmojiService.incrementApiCallCount(cleanUid);
    return emoji;
  }

  /**
   * Generate an AI emoji from an uploaded face image.
   * @param {{ uid: string, fileBuffer: Buffer, mimeType?: string, isPrivate?: boolean|string }} params
   */
  static async createFaceEmoji({ uid, fileBuffer, mimeType = 'image/png', isPrivate = true }) {
    if (!config.REPLICATE_FACETOMANY_MODEL) {
      throw ApiError.internal('REPLICATE_FACETOMANY_MODEL is not configured');
    }

    const cleanUid = String(uid).trim();
    const replicate = getReplicateClient();
    const tempUpload = await uploadImageBuffer(fileBuffer, 'Facemoji', mimeType);

    try {
      const rawOutput = await replicate.run(config.REPLICATE_FACETOMANY_MODEL, {
        input: {
          image: tempUpload.imageUrl,
          style: 'Emoji',
          negative_prompt: '',
          prompt_strength: 4.5,
          denoising_strength: 0.55,
          instant_id_strength: 0.8,
        },
      });

      const generatedUrl = extractReplicateUrl(rawOutput);
      if (!generatedUrl) {
        logger.warn('Replicate face-to-many returned no output:', JSON.stringify(rawOutput));
        throw ApiError.badRequest(
          'Could not generate face emoji from the provided image. Please upload a clear photo containing a visible human face.'
        );
      }

      const transparentUrl = await AiEmojiService.removeBackground(generatedUrl);
      const finalUpload = await uploadImageFromUrl(transparentUrl, 'Facemoji');

      const emoji = await AiEmoji.create({
        uid: cleanUid,
        title: 'Create emoji face',
        name: finalUpload.imageName,
        image: finalUpload.imageName,
        categoryId: 5,
        categoryName: 'Facemoji',
        type: 'AIGenerated',
        isPrivate: parseBoolean(isPrivate, true),
        style: 'Emoji',
      });

      await AiEmojiService.incrementApiCallCount(cleanUid);
      return emoji;
    } finally {
      await deleteImageFromS3(tempUpload.imageName, 'Facemoji').catch((err) => {
        logger.warn(`Failed to delete temporary face upload: ${err.message}`);
      });
    }
  }

  /**
   * Generate an AI emoji using a Flux model.
   * @param {{ uid: string, prompt: string, isPrivate?: boolean|string }} params
   */
  static async createFluxEmoji({ uid, prompt, isPrivate = true }) {
    if (!config.REPLICATE_FLUX_MODEL) {
      throw ApiError.internal('REPLICATE_FLUX_MODEL is not configured');
    }

    const cleanUid = String(uid).trim();
    const cleanPrompt = String(prompt).trim();
    const replicate = getReplicateClient();

    const rawOutput = await replicate.run(config.REPLICATE_FLUX_MODEL, {
      input: {
        prompt: cleanPrompt,
        num_outputs: 1,
        output_format: 'png',
      },
    });

    const generatedUrl = extractReplicateUrl(rawOutput);
    if (!generatedUrl) {
      throw ApiError.internal('Flux model did not return a valid image URL');
    }

    const transparentUrl = await AiEmojiService.removeBackground(generatedUrl);
    const uploaded = await uploadImageFromUrl(transparentUrl, 'AI');

    const emoji = await AiEmoji.create({
      uid: cleanUid,
      title: cleanPrompt,
      name: uploaded.imageName,
      image: uploaded.imageName,
      categoryId: 1,
      categoryName: 'AI',
      type: 'AIGenerated',
      isPrivate: parseBoolean(isPrivate, true),
      style: 'Flux',
    });

    await AiEmojiService.incrementApiCallCount(cleanUid);
    return emoji;
  }

  /**
   * Get paginated AI emojis belonging to a specific user UID, including favorite status.
   */
  static async getUserEmojis(uid, query = {}) {
    const cleanUid = String(uid).trim();
    const { page, limit, offset } = parsePagination(query, 10, 100);

    const { rows, count } = await AiEmoji.findAndCountAll({
      where: { uid: cleanUid },
      include: [
        {
          model: FavAiEmoji,
          as: 'favorites',
          where: { uid: cleanUid },
          required: false,
        },
      ],
      distinct: true,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      items: rows,
      pagination: buildPaginationMeta(page, limit, count),
    };
  }

  /**
   * Get paginated public AI emojis, optionally filtered by categoryId or search query.
   */
  static async getPublicEmojis(query = {}) {
    const { page, limit, offset } = parsePagination(query, 20, 100);
    const where = { isPrivate: false };

    if (query.categoryId !== undefined && query.categoryId !== '') {
      const categoryId = parseInt(query.categoryId, 10);
      if (Number.isNaN(categoryId) || categoryId <= 0) {
        throw ApiError.badRequest('Invalid categoryId');
      }
      where.categoryId = categoryId;
    }

    if (query.q && String(query.q).trim() !== '') {
      const search = `%${String(query.q).trim()}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: search } },
        { style: { [Op.iLike]: search } },
      ];
    }

    const { rows, count } = await AiEmoji.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      items: rows,
      pagination: buildPaginationMeta(page, limit, count),
    };
  }

  /**
   * Favorite or unfavorite an AI emoji for a user.
   */
  static async toggleFavorite({ uid, aiEmojiId, isFavorite }) {
    const cleanUid = String(uid).trim();
    const emoji = await AiEmoji.findByPk(aiEmojiId);
    if (!emoji) {
      throw ApiError.notFound(`AI Emoji with ID ${aiEmojiId} not found`);
    }

    const favValue = parseBoolean(isFavorite, true);
    const [record, created] = await FavAiEmoji.findOrCreate({
      where: { uid: cleanUid, aiEmojiId },
      defaults: { uid: cleanUid, aiEmojiId, isFavorite: favValue },
    });

    if (!created) {
      record.isFavorite = favValue;
      await record.save();
    }

    return record;
  }

  /**
   * Get paginated favorite AI emojis for a user.
   */
  static async getFavorites(uid, query = {}) {
    const cleanUid = String(uid).trim();
    const { page, limit, offset } = parsePagination(query, 20, 100);

    const { rows, count } = await FavAiEmoji.findAndCountAll({
      where: { uid: cleanUid, isFavorite: true },
      include: [
        {
          model: AiEmoji,
          as: 'emoji',
          required: true,
        },
      ],
      limit,
      offset,
      order: [['updatedAt', 'DESC']],
    });

    return {
      items: rows,
      pagination: buildPaginationMeta(page, limit, count),
    };
  }

  /**
   * Update privacy (public/private) of an AI emoji owned by the user.
   */
  static async updatePrivacy({ uid, aiEmojiId, isPrivate }) {
    const cleanUid = String(uid).trim();
    const emoji = await AiEmoji.findOne({ where: { id: aiEmojiId, uid: cleanUid } });
    if (!emoji) {
      throw ApiError.notFound(`AI Emoji with ID ${aiEmojiId} not found for this user`);
    }

    emoji.isPrivate = parseBoolean(isPrivate, true);
    await emoji.save();
    return emoji;
  }

  /**
   * Migrate all AI emoji records from an old UID to a new UID.
   */
  static async updateUid({ oldUid, newUid }) {
    const fromUid = String(oldUid).trim();
    const toUid = String(newUid).trim();

    if (fromUid === toUid) {
      throw ApiError.badRequest('oldUid and newUid must be different');
    }

    await sequelize.transaction(async (transaction) => {
      await AiEmoji.update({ uid: toUid }, { where: { uid: fromUid }, transaction });
      await FavAiEmoji.update({ uid: toUid }, { where: { uid: fromUid }, transaction });
      await AiEmojiPackage.update({ uid: toUid }, { where: { uid: fromUid }, transaction });
    });

    return { oldUid: fromUid, newUid: toUid };
  }

  /**
   * Soft-delete an AI emoji and remove its image from S3.
   */
  static async deleteEmoji({ uid, aiEmojiId }) {
    const cleanUid = String(uid).trim();
    const emoji = await AiEmoji.findOne({ where: { id: aiEmojiId, uid: cleanUid } });
    if (!emoji) {
      throw ApiError.notFound(`AI Emoji with ID ${aiEmojiId} not found for this user`);
    }

    const fileName = emoji.name;
    const categoryName = emoji.categoryName || 'AI';

    await sequelize.transaction(async (transaction) => {
      await FavAiEmoji.destroy({ where: { aiEmojiId }, transaction });
      await emoji.destroy({ transaction });
    });
    await deleteImageFromS3(fileName, categoryName).catch((err) => {
      logger.warn(`Failed to delete S3 image ${categoryName}/${fileName}: ${err.message}`);
    });

    return { id: aiEmojiId };
  }

  /**
   * Save an installed emoji package for a user.
   */
  static async savePackage({ uid, packageName }) {
    const cleanUid = String(uid).trim();
    const cleanName = String(packageName).trim();

    const [pkg] = await AiEmojiPackage.findOrCreate({
      where: { uid: cleanUid, packageName: cleanName },
      defaults: { uid: cleanUid, packageName: cleanName },
    });

    return pkg;
  }

  /**
   * List saved emoji packages for a user.
   */
  static async getPackages(uid) {
    return AiEmojiPackage.findAll({
      where: { uid: String(uid).trim() },
      order: [['createdAt', 'DESC']],
    });
  }
}

export default AiEmojiService;
