const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { updateProfileSchema, updateStatusSchema } = require('../validators/user.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// Customer Routes
router.get(
  '/profile',
  authenticate,
  authorize(ROLES.CUSTOMER),
  userController.getProfile
);

router.patch(
  '/profile',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(updateProfileSchema),
  userController.updateProfile
);

// Admin Routes (Admin manages customer status)
router.patch(
  '/:userId/status',
  authenticate,
  authorize(ROLES.ADMIN),
  validateBody(updateStatusSchema),
  userController.updateStatusByAdmin
);

module.exports = router;
