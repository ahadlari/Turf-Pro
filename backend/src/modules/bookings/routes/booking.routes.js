const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/booking.controller');
const { 
  createBookingSchema, 
  updateBookingStatusSchema 
} = require('../validators/booking.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// ==============================
// Customer Routes
// ==============================
router.post(
  '/',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(createBookingSchema),
  bookingController.createBooking
);

router.get(
  '/customer/me',
  authenticate,
  authorize(ROLES.CUSTOMER),
  bookingController.getMyBookings
);

// ==============================
// Owner Routes
// ==============================
router.get(
  '/owner/me',
  authenticate,
  authorize(ROLES.OWNER),
  bookingController.getOwnerBookings
);

// ==============================
// Admin Routes
// ==============================
router.get(
  '/admin/all',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  bookingController.getAllBookingsAdmin
);

// ==============================
// Shared Routes (Customer or Owner cancelling)
// ==============================
router.patch(
  '/:bookingId/status',
  authenticate,
  validateBody(updateBookingStatusSchema),
  bookingController.cancelBooking
);

module.exports = router;
