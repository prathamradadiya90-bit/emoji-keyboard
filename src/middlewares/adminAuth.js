import crypto from 'crypto';
import { ApiError } from '../utils/apiError.js';
import { config } from '../config/env.js';

/**
 * Constant-time string comparison to prevent timing attacks on API keys.
 */
const safeEqual = (a, b) => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Admin authentication middleware.
 * Validates the admin API key from the x-admin-api-key header.
 */
export const adminAuth = (req, res, next) => {
  const apiKey = req.headers['x-admin-api-key'];

  if (!apiKey) {
    throw ApiError.unauthorized('Admin API key is required. Provide it via x-admin-api-key header.');
  }

  if (!safeEqual(apiKey, config.ADMIN_API_KEY)) {
    throw ApiError.forbidden('Invalid admin API key');
  }

  next();
};

export default adminAuth;
