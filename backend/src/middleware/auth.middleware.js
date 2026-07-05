const jwt = require('jsonwebtoken');
const { env } = require('../config');
const { AuthenticationError } = require('../shared/errors');
const { createModuleLogger } = require('../infrastructure/logger');

const logger = createModuleLogger('AuthMiddleware');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Access token is required.');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('Access token is required.');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      authUid: decoded.authUid,
      role: decoded.role,
      email: decoded.email,
      phone: decoded.phone,
      businessId: decoded.businessId,
    };

    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return next(error);
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Access token has expired.'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid access token.'));
    }
    logger.error('Authentication error', { error: error.message });
    return next(new AuthenticationError('Authentication failed.'));
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      authUid: decoded.authUid,
      role: decoded.role,
      email: decoded.email,
      phone: decoded.phone,
      businessId: decoded.businessId,
    };

    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

module.exports = { authenticate, optionalAuth };
