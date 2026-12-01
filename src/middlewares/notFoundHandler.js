import { ApiError } from '../utils/apiError.js';

/**
 * 404 Route Not Found middleware.
 */
export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: [${req.method}] ${req.originalUrl}`));
};

export default notFoundHandler;
