const express = require('express');
const router = express.Router();

const ownerController = require('../controllers/owner.controller');
const { 
  updateProfileSchema, 
  kycSubmitSchema, 
  adminApproveRejectSchema, 
  adminUpdateStatusSchema 
} = require('../validators/owner.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// ==============================
// Owner self-service routes
// ==============================
router.get(
  '/profile',
  authenticate,
  authorize(ROLES.OWNER),
  ownerController.getProfile
);

router.patch(
  '/profile',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(updateProfileSchema),
  ownerController.updateProfile
);

router.post(
  '/kyc',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(kycSubmitSchema),
  ownerController.submitKyc
);

// ==============================
// Admin management routes
// ==============================
router.get(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  ownerController.getAllOwners
);

router.get(
  '/:ownerId',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  ownerController.getOwnerById
);

router.post(
  '/:ownerId/approve',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  ownerController.approveOwner
);

router.post(
  '/:ownerId/reject',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  validateBody(adminApproveRejectSchema),
  ownerController.rejectOwner
);

router.patch(
  '/:ownerId/status',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  validateBody(adminUpdateStatusSchema),
  ownerController.updateStatusByAdmin
);

module.exports = router;
