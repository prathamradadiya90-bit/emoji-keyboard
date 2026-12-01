import { config } from '../config/env.js';
import { HttpStatus } from '../constants/httpStatusCodes.js';
import logger from '../utils/logger.js';

/**
 * Normalize known framework/database errors into HTTP status codes and messages.
 */
const normalizeError = (err) => {
  if (err.statusCode) {
    return {
      statusCode: err.statusCode,
      message: err.message || 'Error',
      errors: err.errors || [],
    };
  }

  // Upstream HTTP client errors (e.g. Replicate SDK 429 rate limits)
  if (err.response?.status && Number.isInteger(err.response.status)) {
    return {
      statusCode: err.response.status,
      message: err.message || 'Upstream API error',
      errors: [],
    };
  }

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return {
      statusCode: HttpStatus.BAD_REQUEST,
      message: 'Invalid JSON payload',
      errors: [],
    };
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    return {
      statusCode: HttpStatus.BAD_REQUEST,
      message: 'Validation failed',
      errors: err.errors?.map((e) => e.message) || [],
    };
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors?.[0]?.path || 'resource';
    return {
      statusCode: HttpStatus.CONFLICT,
      message: `Duplicate value for "${field}"`,
      errors: err.errors?.map((e) => e.message) || [],
    };
  }

  // Sequelize foreign key / database input errors
  if (
    err.name === 'SequelizeForeignKeyConstraintError' ||
    err.name === 'SequelizeDatabaseError'
  ) {
    return {
      statusCode: HttpStatus.BAD_REQUEST,
      message: err.message || 'Database request error',
      errors: [],
    };
  }

  return {
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    message: err.message || 'Internal Server Error',
    errors: [],
  };
};

/**
 * Global error handling middleware.
 */
export const errorHandler = (err, req, res, next) => {
  const { statusCode, message, errors } = normalizeError(err);

  // Log unexpected internal errors
  if (statusCode === HttpStatus.INTERNAL_SERVER_ERROR) {
    logger.error(`[${req.method}] ${req.originalUrl} - ${err.stack || err.message}`);
  }

  const responsePayload = {
    success: false,
    statusCode,
    message,
    ...(errors.length > 0 && { errors }),
    ...(config.isDevelopment && { stack: err.stack }),
  };

  res.status(statusCode).json(responsePayload);
};

export default errorHandler;
