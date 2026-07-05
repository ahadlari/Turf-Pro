const turfService = require('../services/turf.service');
const { formatTurfResponse, formatTurfList } = require('../dto/turf.dto');
const { sendSuccess, sendCreated, sendPaginated } = require('../../../shared');

const createTurf = async (req, res, next) => {
  try {
    const turf = await turfService.createTurf(req.user.id, req.body);
    return sendCreated(res, formatTurfResponse(turf), 'Turf created successfully.');
  } catch (error) {
    next(error);
  }
};

const updateTurf = async (req, res, next) => {
  try {
    const turf = await turfService.updateTurf(req.user.id, req.params.turfId, req.body);
    return sendSuccess(res, formatTurfResponse(turf), 'Turf updated successfully.');
  } catch (error) {
    next(error);
  }
};

const getMyTurfs = async (req, res, next) => {
  try {
    const turfs = await turfService.getTurfsByOwner(req.user.id);
    const pagination = { page: 1, limit: 100, totalCount: turfs.length };
    return sendPaginated(res, turfs.map(formatTurfResponse), pagination, 'Owner turfs retrieved.');
  } catch (error) {
    next(error);
  }
};

const getTurfById = async (req, res, next) => {
  try {
    const turf = await turfService.getTurfById(req.params.turfId);
    return sendSuccess(res, formatTurfResponse(turf), 'Turf retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const searchTurfs = async (req, res, next) => {
  try {
    const turfs = await turfService.searchTurfs(req.query);
    const pagination = { page: 1, limit: req.query.limit || 20, totalCount: turfs.length };
    return sendPaginated(res, turfs.map(formatTurfResponse), pagination, 'Search results retrieved.');
  } catch (error) {
    next(error);
  }
};

const verifyTurfByAdmin = async (req, res, next) => {
  try {
    const turf = await turfService.verifyTurfByAdmin(req.user.id, req.params.turfId);
    return sendSuccess(res, formatTurfResponse(turf), 'Turf verified successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTurf,
  updateTurf,
  getMyTurfs,
  getTurfById,
  searchTurfs,
  verifyTurfByAdmin,
};
