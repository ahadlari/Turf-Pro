const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const {
  loginSchema,
  registerCustomerSchema,
  registerOwnerSchema,
  refreshTokenSchema,
} = require('../validators/auth.validator');
const { validateBody, authenticate, authRateLimiter } = require('../../../middleware');

router.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  authController.login
);

router.post(
  '/register',
  authRateLimiter,
  validateBody(registerCustomerSchema),
  authController.registerCustomer
);

router.post(
  '/register-owner',
  authRateLimiter,
  validateBody(registerOwnerSchema),
  authController.registerOwner
);

router.post(
  '/refresh',
  validateBody(refreshTokenSchema),
  authController.refresh
);

router.post(
  '/logout',
  authenticate,
  authController.logout
);

module.exports = router;
