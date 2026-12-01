import { ApiError } from '../utils/apiError.js';

/**
 * Parse a strict positive integer, returning null if invalid.
 * Rejects partial numeric strings like "12abc".
 * @param {*} value
 * @returns {number|null}
 */
export const parsePositiveInt = (value) => {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const num = Number(value.trim());
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  return null;
};

/**
 * Request body validation middleware factory.
 * @param {string[]} requiredFields - Array of required field names
 * @returns {import('express').RequestHandler}
 */
export const validateBody = (requiredFields = []) => {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = [];

    for (const field of requiredFields) {
      const value = body[field];
      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
        errors.push(`"${field}" is required`);
      }
    }

    if (errors.length > 0) {
      throw ApiError.badRequest('Validation failed', errors);
    }

    next();
  };
};

/**
 * Validate positive integer ID route parameter.
 */
export const validateId = (paramName = 'id') => {
  return (req, res, next) => {
    const raw = req.params[paramName];
    if (parsePositiveInt(raw) === null) {
      throw ApiError.badRequest(`Invalid ${paramName}: "${raw}" is not a valid ID`);
    }
    next();
  };
};

export default { parsePositiveInt, validateBody, validateId };
