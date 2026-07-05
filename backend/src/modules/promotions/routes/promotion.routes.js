const express = require('express');
const router = express.Router();

const promotionController = require('../controllers/promotion.controller');
const { 
  createPromotionSchema, 
  validatePromotionSchema 
} = require('../validators/promotion.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// Any authenticated user can validate a code
router.post(
  '/validate',
  authenticate,
  validateBody(validatePromotionSchema),
  promotionController.validatePromotion
);

// Owners/Admins can create promotions
router.post(
  '/',
  authenticate,
  authorize(ROLES.OWNER, ROLES.ADMIN, ROLES.SUPERADMIN),
  validateBody(createPromotionSchema),
  promotionController.createPromotion
);

// Owners view their promotions
router.get(
  '/owner/me',
  authenticate,
  authorize(ROLES.OWNER),
  promotionController.getOwnerPromotions
);

module.exports = router;
