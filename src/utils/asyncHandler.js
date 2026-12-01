/**
 * Higher-order function to catch errors from async route handlers
 * and pass them to the next() error handler middleware.
 *
 * @param {Function} fn - Async controller or middleware function
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
