const { maskSensitiveData } = require('../../../shared');

const formatOwnerProfile = (owner, includeSensitive = false) => {
  const profile = {
    id: owner.id,
    businessId: owner.businessId,
    fullName: owner.fullName,
    businessName: owner.businessName,
    email: owner.email,
    phone: owner.phone,
    profileImage: owner.profileImage,
    kycStatus: owner.kycStatus,
    approvalStatus: owner.approvalStatus,
    commissionRate: owner.commissionRate,
    status: owner.status,
    createdAt: owner.createdAt ? (owner.createdAt.toDate ? owner.createdAt.toDate().toISOString() : new Date(owner.createdAt).toISOString()) : null,
    updatedAt: owner.updatedAt ? (owner.updatedAt.toDate ? owner.updatedAt.toDate().toISOString() : new Date(owner.updatedAt).toISOString()) : null,
  };

  // We mask bank details unless the requester is the owner themselves or an admin.
  // In the MAD, it says never return sensitive bank info in public APIs.
  if (owner.bankAccount) {
    if (includeSensitive) {
      profile.bankAccount = owner.bankAccount;
    } else {
      profile.bankAccount = maskSensitiveData(owner.bankAccount, ['accountNumber']);
    }
  }

  if (owner.kycDocuments && includeSensitive) {
    profile.kycDocuments = owner.kycDocuments;
  }

  return profile;
};

const formatOwnerList = (owners, pagination) => {
  return {
    data: owners.map(o => formatOwnerProfile(o, false)), // Lists never include sensitive data
    pagination,
  };
};

module.exports = {
  formatOwnerProfile,
  formatOwnerList,
};
