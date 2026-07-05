const userService = require('../services/user.service');
const { formatUserProfile } = require('../dto/user.dto');
const { sendSuccess } = require('../../../shared');

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.id);
    return sendSuccess(res, formatUserProfile(user), 'Profile retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const updatedUser = await userService.updateProfile(req.user.id, req.body);
    return sendSuccess(res, formatUserProfile(updatedUser), 'Profile updated successfully.');
  } catch (error) {
    next(error);
  }
};

const updateStatusByAdmin = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;
    
    const updatedUser = await userService.updateUserStatus(userId, status);
    return sendSuccess(res, formatUserProfile(updatedUser), `User status updated to ${status}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  updateStatusByAdmin,
};
