const { AuthorizationError } = require('../shared/errors');

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AuthorizationError(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}.`
        )
      );
    }

    next();
  };
};

const authorizeOwnership = (getResourceOwnerId) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(new AuthorizationError('Authentication required.'));
      }

      if (req.user.role === 'superadmin') {
        return next();
      }

      const resourceOwnerId = await getResourceOwnerId(req);

      if (resourceOwnerId !== req.user.id) {
        return next(
          new AuthorizationError('You do not have access to this resource.')
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { authorize, authorizeOwnership };
