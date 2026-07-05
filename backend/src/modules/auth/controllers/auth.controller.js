const authService = require('../services/auth.service');
const { formatAuthResponse } = require('../dto/auth.dto');
const { sendSuccess, sendCreated, sendError } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('AuthController');

const login = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    
    const { user, tokens } = await authService.login(idToken);
    
    logger.info(`User logged in: ${user.id}`);
    
    return sendSuccess(
      res, 
      formatAuthResponse(user, tokens.accessToken, tokens.refreshToken),
      'Login successful.'
    );
  } catch (error) {
    if (error.name === 'AuthenticationError' && error.message.includes('not found')) {
      // Special case: valid firebase token but no DB profile
      return sendError(res, error.message, 404, 'USER_NOT_FOUND');
    }
    next(error);
  }
};

const registerCustomer = async (req, res, next) => {
  try {
    const { user, tokens } = await authService.registerCustomer(req.body);
    
    logger.info(`Customer registered: ${user.id}`);
    
    return sendCreated(
      res, 
      formatAuthResponse(user, tokens.accessToken, tokens.refreshToken),
      'Customer registration successful.'
    );
  } catch (error) {
    next(error);
  }
};

const registerOwner = async (req, res, next) => {
  try {
    const { user, tokens } = await authService.registerOwner(req.body);
    
    logger.info(`Owner registered: ${user.id}`);
    
    return sendCreated(
      res, 
      formatAuthResponse(user, tokens.accessToken, tokens.refreshToken),
      'Owner registration successful. Please complete KYC.'
    );
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    const tokens = authService.refreshTokens(refreshToken);
    
    return sendSuccess(
      res,
      { tokens },
      'Tokens refreshed successfully.'
    );
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    // Since we use stateless JWTs, logout is mostly handled client-side by deleting the tokens.
    // If we tracked refresh tokens in the database, we would invalidate them here.
    logger.info(`User logged out: ${req.user.id}`);
    
    return sendSuccess(res, null, 'Logged out successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  registerCustomer,
  registerOwner,
  refresh,
  logout,
};
