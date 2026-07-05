const express = require('express');
const router = express.Router();

const slotController = require('../controllers/slot.controller');
const { 
  slotGenerateSchema, 
  slotUpdateStatusSchema, 
  getSlotsQuerySchema 
} = require('../validators/slot.validator');
const { validateBody, validateQuery, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// ==============================
// Public Routes
// ==============================
// Anyone can view slots (customers booking, or public viewing)
router.get(
  '/',
  validateQuery(getSlotsQuerySchema),
  slotController.getSlots
);

// ==============================
// Owner Routes
// ==============================
router.post(
  '/generate',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(slotGenerateSchema),
  slotController.generateSlots
);

router.patch(
  '/:slotId/status',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(slotUpdateStatusSchema),
  slotController.updateSlotStatus
);

module.exports = router;
