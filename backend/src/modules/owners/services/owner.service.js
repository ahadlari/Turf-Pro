const { FirestoreRepository } = require('../../../infrastructure/database');
const { 
  NotFoundError, 
  BusinessRuleError, 
  COLLECTIONS,
  KYC_STATUS,
  OWNER_APPROVAL_STATUS,
  OWNER_STATUS
} = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('OwnerService');
const ownerRepository = new FirestoreRepository(COLLECTIONS.OWNERS);

class OwnerService {
  async getProfile(ownerId) {
    const owner = await ownerRepository.findById(ownerId);
    if (!owner) {
      throw new NotFoundError('Owner profile');
    }
    return owner;
  }

  async updateProfile(ownerId, updateData) {
    await this.getProfile(ownerId);
    
    // Ensure sensitive/status fields aren't updated via basic profile update
    const safeData = { ...updateData };
    delete safeData.kycStatus;
    delete safeData.approvalStatus;
    delete safeData.commissionRate;
    delete safeData.status;

    const updatedOwner = await ownerRepository.update(ownerId, safeData);
    logger.info(`Owner profile updated: ${ownerId}`);
    
    return updatedOwner;
  }

  async submitKyc(ownerId, kycData) {
    const owner = await this.getProfile(ownerId);
    
    if (owner.kycStatus === KYC_STATUS.APPROVED) {
      throw new BusinessRuleError('KYC is already approved.');
    }

    // In a real application, bankAccount.accountNumber should be encrypted here
    // using a KMS or crypto library before saving to the database.
    // For this implementation, we will save it as provided.

    const updatedOwner = await ownerRepository.update(ownerId, {
      ...kycData,
      kycStatus: KYC_STATUS.SUBMITTED,
      status: OWNER_STATUS.UNDER_REVIEW,
    });

    logger.info(`Owner KYC submitted: ${ownerId}`);
    return updatedOwner;
  }

  async getAllOwners(options = {}) {
    const { limit = 20, startAfter } = options;
    const owners = await ownerRepository.findMany([], { limit, startAfter });
    return owners;
  }

  async approveOwner(adminId, ownerId) {
    const owner = await this.getProfile(ownerId);
    
    if (owner.kycStatus !== KYC_STATUS.SUBMITTED && owner.kycStatus !== KYC_STATUS.APPROVED) {
      throw new BusinessRuleError('Owner must submit KYC before approval.');
    }

    const updatedOwner = await ownerRepository.update(ownerId, {
      kycStatus: KYC_STATUS.APPROVED,
      approvalStatus: OWNER_APPROVAL_STATUS.APPROVED,
      status: OWNER_STATUS.APPROVED,
      approvedAt: new Date(),
      approvedBy: adminId,
    });

    logger.info(`Owner approved: ${ownerId} by Admin: ${adminId}`);
    // TODO: Trigger cloud function / email notification
    return updatedOwner;
  }

  async rejectOwner(adminId, ownerId, reason) {
    await this.getProfile(ownerId);

    const updatedOwner = await ownerRepository.update(ownerId, {
      kycStatus: KYC_STATUS.REJECTED,
      approvalStatus: OWNER_APPROVAL_STATUS.REJECTED,
      rejectionReason: reason,
      // Status might stay UNDER_REVIEW or go back to KYC_PENDING
      status: OWNER_STATUS.KYC_PENDING, 
    });

    logger.info(`Owner rejected: ${ownerId} by Admin: ${adminId}. Reason: ${reason}`);
    // TODO: Trigger email notification
    return updatedOwner;
  }

  async updateStatusByAdmin(adminId, ownerId, status, reason) {
    await this.getProfile(ownerId);
    
    const updatedOwner = await ownerRepository.update(ownerId, {
      status,
      statusUpdateReason: reason,
      statusUpdatedAt: new Date(),
      statusUpdatedBy: adminId,
    });

    logger.info(`Owner status updated to ${status} for ${ownerId} by Admin ${adminId}`);
    return updatedOwner;
  }
}

module.exports = new OwnerService();
