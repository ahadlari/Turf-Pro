const winston = require('winston');
const path = require('path');
const env = require('../config/environment');

const LOG_DIR = path.resolve(process.cwd(), env.LOG_DIR || 'logs');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, module, requestId, userId, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]`;
    if (module) log += ` [${module}]`;
    if (requestId) log += ` [req:${requestId}]`;
    if (userId) log += ` [user:${userId}]`;
    log += ` ${message}`;
    const metaKeys = Object.keys(meta);
    if (metaKeys.length > 0 && !(metaKeys.length === 1 && meta.stack)) {
      const filteredMeta = { ...meta };
      delete filteredMeta.stack;
      if (Object.keys(filteredMeta).length > 0) {
        log += ` ${JSON.stringify(filteredMeta)}`;
      }
    }
    if (meta.stack) {
      log += `\n${meta.stack}`;
    }
    return log;
  })
);

const jsonFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const transports = [
  new winston.transports.Console({
    format: env.isProduction() ? jsonFormat : logFormat,
  }),
];

if (env.isProduction()) {
  transports.push(
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'error.log'),
      level: 'error',
      format: jsonFormat,
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'combined.log'),
      format: jsonFormat,
      maxsize: 10 * 1024 * 1024,
      maxFiles: 10,
    })
  );
}

const logger = winston.createLogger({
  level: env.LOG_LEVEL || 'debug',
  defaultMeta: { service: 'turfbook-pro' },
  transports,
  exitOnError: false,
});

const createModuleLogger = (moduleName) => {
  return {
    info: (message, meta = {}) =>
      logger.info(message, { module: moduleName, ...meta }),
    warn: (message, meta = {}) =>
      logger.warn(message, { module: moduleName, ...meta }),
    error: (message, meta = {}) =>
      logger.error(message, { module: moduleName, ...meta }),
    debug: (message, meta = {}) =>
      logger.debug(message, { module: moduleName, ...meta }),
    http: (message, meta = {}) =>
      logger.http(message, { module: moduleName, ...meta }),
  };
};

module.exports = { logger, createModuleLogger };
