const formatUserProfile = (user) => {
  return {
    id: user.id,
    businessId: user.businessId,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage,
    cityId: user.cityId,
    status: user.status,
    walletId: user.walletId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

const formatUserList = (users, pagination) => {
  return {
    data: users.map(formatUserProfile),
    pagination,
  };
};

module.exports = {
  formatUserProfile,
  formatUserList,
};
