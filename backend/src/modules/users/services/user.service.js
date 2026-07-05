const { FirestoreRepository } = require('../../../infrastructure/database');
const { NotFoundError, COLLECTIONS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('UserService');
const userRepository = new FirestoreRepository(COLLECTIONS.USERS);

class UserService {
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile');
    }
    return user;
  }

  async updateProfile(userId, updateData) {
    // Verify user exists first
    await this.getProfile(userId);
    
    // Perform update
    const updatedUser = await userRepository.update(userId, updateData);
    logger.info(`User profile updated: ${userId}`);
    
    return updatedUser;
  }

  async getAllUsers(options = {}) {
    const { limit = 20, startAfter } = options;
    const users = await userRepository.findMany([], { limit, startAfter });
    return users;
  }

  async updateUserStatus(userId, status) {
    await this.getProfile(userId);
    const updatedUser = await userRepository.update(userId, { status });
    logger.info(`User status updated to ${status}: ${userId}`);
    return updatedUser;
  }
}

module.exports = new UserService();
