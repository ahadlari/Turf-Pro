const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/review.controller');
const { createReviewSchema } = require('../validators/review.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// Public route to view reviews for a turf
router.get(
  '/turf/:turfId',
  reviewController.getTurfReviews
);

// Customer route to add a review
router.post(
  '/',
  authenticate,
  authorize(ROLES.CUSTOMER),
  validateBody(createReviewSchema),
  reviewController.addReview
);

module.exports = router;
