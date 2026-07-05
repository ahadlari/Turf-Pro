const adminService = require('../services/admin.service');
const { formatAnalyticsResponse } = require('../dto/admin.dto');
const { sendSuccess } = require('../../../shared');

const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await adminService.getGlobalAnalytics();
    return sendSuccess(res, formatAnalyticsResponse(analytics), 'Analytics retrieved.');
  } catch (error) {
    next(error);
  }
};

const getPendingTurfs = async (req, res, next) => {
  try {
    const turfs = await adminService.getPendingTurfs();
    return sendSuccess(res, turfs, 'Pending turfs retrieved.');
  } catch (error) {
    next(error);
  }
};

const verifyTurf = async (req, res, next) => {
  try {
    const { turfId } = req.params;
    const { status, rejectionReason } = req.body;
    const turf = await adminService.verifyTurf(turfId, status, rejectionReason);
    return sendSuccess(res, turf, `Turf verification updated to ${status}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics,
  getPendingTurfs,
  verifyTurf,
};
