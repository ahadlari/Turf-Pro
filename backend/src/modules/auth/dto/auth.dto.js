const formatAuthResponse = (user, accessToken, refreshToken) => {
  return {
    user: {
      id: user.id,
      authUid: user.authUid,
      email: user.email,
      phone: user.phone,
      role: user.role,
      fullName: user.fullName,
      businessId: user.businessId,
      status: user.status || user.approvalStatus,
    },
    tokens: {
      accessToken,
      refreshToken,
    },
  };
};

module.exports = {
  formatAuthResponse,
};
