const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const { 
  createOrderSchema, 
  verifyPaymentSchema,
  confirmFreeSchema
} = require('../validators/payment.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// Both order creation and verification are done by customers during checkout
router.post(
  '/order',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(createOrderSchema),
  paymentController.createOrder
);

router.post(
  '/verify',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(verifyPaymentSchema),
  paymentController.verifyPayment
);

router.post(
  '/confirm-free',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(confirmFreeSchema),
  paymentController.confirmFreeBooking
);

module.exports = router;
