const rateLimit = require('express-rate-limit');
const { env } = require('../config');
const { sendError } = require('../shared/response');

const createRateLimiter = (options = {}) => {
  return rateLimit({
    windowMs: options.windowMs || env.RATE_LIMIT_WINDOW_MS,
    max: options.max || env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      return sendError(
        res,
        'Too many requests. Please try again later.',
        429,
        'RATE_LIMIT_EXCEEDED'
      );
    },
    keyGenerator: (req) => {
      return req.user?.id || req.ip;
    },
  });
};

const globalRateLimiter = createRateLimiter();

const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
});

const paymentRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
});

const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
});

module.exports = {
  createRateLimiter,
  globalRateLimiter,
  authRateLimiter,
  paymentRateLimiter,
  uploadRateLimiter,
};
