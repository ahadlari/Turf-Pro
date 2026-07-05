const { AppError } = require('../shared/errors');
const { sendError } = require('../shared/response');
const { createModuleLogger } = require('../infrastructure/logger');

const logger = createModuleLogger('ErrorHandler');

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(err.message, {
        statusCode: err.statusCode,
        errorCode: err.errorCode,
        stack: err.stack,
        requestId: req.requestId,
        userId: req.user?.id,
        path: req.originalUrl,
        method: req.method,
      });
    } else {
      logger.warn(err.message, {
        statusCode: err.statusCode,
        errorCode: err.errorCode,
        requestId: req.requestId,
        userId: req.user?.id,
        path: req.originalUrl,
        method: req.method,
      });
    }

    return sendError(
      res,
      err.message,
      err.statusCode,
      err.errorCode,
      err.errors
    );
  }

  if (err.type === 'entity.parse.failed') {
    return sendError(res, 'Invalid JSON in request body.', 400, 'INVALID_JSON');
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, 'File size exceeds the allowed limit.', 400, 'FILE_TOO_LARGE');
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return sendError(res, 'Unexpected file field.', 400, 'UNEXPECTED_FILE');
  }

  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    requestId: req.requestId,
    userId: req.user?.id,
    path: req.originalUrl,
    method: req.method,
  });

  const message =
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred. Please try again later.'
      : err.message;

  return sendError(res, message, 500, 'INTERNAL_ERROR');
};

const notFoundHandler = (req, res) => {
  return sendError(
    res,
    `Route ${req.method} ${req.originalUrl} not found.`,
    404,
    'ROUTE_NOT_FOUND'
  );
};

module.exports = { errorHandler, notFoundHandler };
