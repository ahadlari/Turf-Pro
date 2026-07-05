const express = require('express');
const router = express.Router();

const adminController = require('../controllers/admin.controller');
const { verifyTurfSchema } = require('../validators/admin.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// All routes require SUPERADMIN access
router.use(authenticate, authorize(ROLES.SUPERADMIN));

router.get('/analytics', adminController.getAnalytics);

router.get('/turfs/pending', adminController.getPendingTurfs);

router.post(
  '/turfs/:turfId/verify',
  validateBody(verifyTurfSchema),
  adminController.verifyTurf
);

module.exports = router;
