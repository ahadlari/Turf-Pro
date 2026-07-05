const ownerService = require('../services/owner.service');
const { formatOwnerProfile, formatOwnerList } = require('../dto/owner.dto');
const { sendSuccess, sendPaginated } = require('../../../shared');

const getProfile = async (req, res, next) => {
  try {
    const owner = await ownerService.getProfile(req.user.id);
    // Requesting own profile returns sensitive info
    return sendSuccess(res, formatOwnerProfile(owner, true), 'Profile retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const updatedOwner = await ownerService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, formatOwnerProfile(updatedOwner, true), 'Profile updated successfully.');
  } catch (error) {
    next(error);
  }
};

const submitKyc = async (req, res, next) => {
  try {
    const updatedOwner = await ownerService.submitKyc(req.user.id, req.body);
    return sendSuccess(res, formatOwnerProfile(updatedOwner, true), 'KYC submitted successfully. Awaiting admin approval.');
  } catch (error) {
    next(error);
  }
};

// Admin Controllers
const getAllOwners = async (req, res, next) => {
  try {
    const owners = await ownerService.getAllOwners(req.query);
    // TODO: implement actual pagination metadata
    const pagination = { page: 1, limit: 20, totalCount: owners.length }; 
    return sendPaginated(res, owners.map(o => formatOwnerProfile(o, true)), pagination, 'Owners retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getOwnerById = async (req, res, next) => {
  try {
    const owner = await ownerService.getProfile(req.params.ownerId);
    // Admin gets sensitive info
    return sendSuccess(res, formatOwnerProfile(owner, true), 'Owner retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const approveOwner = async (req, res, next) => {
  try {
    const { ownerId } = req.params;
    const adminId = req.user.id;
    const updatedOwner = await ownerService.approveOwner(adminId, ownerId);
    return sendSuccess(res, formatOwnerProfile(updatedOwner, true), 'Owner approved successfully.');
  } catch (error) {
    next(error);
  }
};

const rejectOwner = async (req, res, next) => {
  try {
    const { ownerId } = req.params;
    const { reason } = req.body;
    const adminId = req.user.id;
    const updatedOwner = await ownerService.rejectOwner(adminId, ownerId, reason);
    return sendSuccess(res, formatOwnerProfile(updatedOwner, true), 'Owner rejected.');
  } catch (error) {
    next(error);
  }
};

const updateStatusByAdmin = async (req, res, next) => {
  try {
    const { ownerId } = req.params;
    const { status, reason } = req.body;
    const adminId = req.user.id;
    
    const updatedOwner = await ownerService.updateStatusByAdmin(adminId, ownerId, status, reason);
    return sendSuccess(res, formatOwnerProfile(updatedOwner, true), `Owner status updated to ${status}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  submitKyc,
  getAllOwners,
  getOwnerById,
  approveOwner,
  rejectOwner,
  updateStatusByAdmin,
};
