import { HttpStatus } from '../constants/httpStatusCodes.js';

export class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Error description
   * @param {Array} errors - Optional validation or field-level error details
   * @param {string} stack - Optional stack trace override
   */
  constructor(
    statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    message = 'An unexpected error occurred',
    errors = [],
    stack = ''
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static badRequest(message = 'Bad Request', errors = []) {
    return new ApiError(HttpStatus.BAD_REQUEST, message, errors);
  }

  static unauthorized(message = 'Unauthorized') {
    return new ApiError(HttpStatus.UNAUTHORIZED, message);
  }

  static forbidden(message = 'Forbidden') {
    return new ApiError(HttpStatus.FORBIDDEN, message);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(HttpStatus.NOT_FOUND, message);
  }

  static conflict(message = 'Resource conflict') {
    return new ApiError(HttpStatus.CONFLICT, message);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, message);
  }
}

export default ApiError;
