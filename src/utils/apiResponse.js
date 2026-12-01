import { HttpStatus } from '../constants/httpStatusCodes.js';

export class ApiResponse {
  /**
   * Send a successful JSON response
   * @param {import('express').Response} res
   * @param {*} data
   * @param {string} message
   * @param {number} statusCode
   */
  static success(res, data = null, message = 'Success', statusCode = HttpStatus.OK) {
    return res.status(statusCode).json({
      success: true,
      statusCode,
      message,
      data,
    });
  }

  /**
   * Send a created (201) JSON response
   * @param {import('express').Response} res
   * @param {*} data
   * @param {string} message
   */
  static created(res, data = null, message = 'Resource created successfully') {
    return ApiResponse.success(res, data, message, HttpStatus.CREATED);
  }

  /**
   * Send an error JSON response
   * @param {import('express').Response} res
   * @param {string} message
   * @param {number} statusCode
   * @param {Array} errors
   */
  static error(res, message = 'Error', statusCode = HttpStatus.INTERNAL_SERVER_ERROR, errors = []) {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      ...(errors.length > 0 && { errors }),
    });
  }
}

export default ApiResponse;
