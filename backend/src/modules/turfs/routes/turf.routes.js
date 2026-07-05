const express = require('express');
const router = express.Router();

const turfController = require('../controllers/turf.controller');
const { 
  turfCreateSchema, 
  turfUpdateSchema, 
  searchQuerySchema 
} = require('../validators/turf.validator');
const { validateBody, validateQuery, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// ==============================
// Public Routes
// ==============================
router.get(
  '/search',
  validateQuery(searchQuerySchema),
  turfController.searchTurfs
);

router.get(
  '/:turfId',
  turfController.getTurfById
);

// ==============================
// Owner Routes
// ==============================
router.post(
  '/',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(turfCreateSchema),
  turfController.createTurf
);

router.get(
  '/owner/me',
  authenticate,
  authorize(ROLES.OWNER),
  turfController.getMyTurfs
);

router.patch(
  '/:turfId',
  authenticate,
  authorize(ROLES.OWNER),
  validateBody(turfUpdateSchema),
  turfController.updateTurf
);

// ==============================
// Admin Routes
// ==============================
router.post(
  '/:turfId/verify',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.SUPERADMIN),
  turfController.verifyTurfByAdmin
);

module.exports = router;
