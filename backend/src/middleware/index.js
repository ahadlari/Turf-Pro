const { authenticate, optionalAuth } = require('./auth.middleware');
const { authorize, authorizeOwnership } = require('./authorization.middleware');
const { validate, validateBody, validateQuery, validateParams } = require('./validation.middleware');
const { errorHandler, notFoundHandler } = require('./error.middleware');
const { requestLogger } = require('./requestLogger.middleware');
const {
  createRateLimiter,
  globalRateLimiter,
  authRateLimiter,
  paymentRateLimiter,
  uploadRateLimiter,
} = require('./rateLimiter.middleware');

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  authorizeOwnership,
  validate,
  validateBody,
  validateQuery,
  validateParams,
  errorHandler,
  notFoundHandler,
  requestLogger,
  createRateLimiter,
  globalRateLimiter,
  authRateLimiter,
  paymentRateLimiter,
  uploadRateLimiter,
};
