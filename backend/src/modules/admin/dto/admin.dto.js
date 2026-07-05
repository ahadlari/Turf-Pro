const formatAnalyticsResponse = (data) => {
  return {
    totalUsers: data.totalUsers || 0,
    totalTurfs: data.totalTurfs || 0,
    totalBookings: data.totalBookings || 0,
    totalRevenue: data.totalRevenue || 0,
    recentBookings: data.recentBookings || [],
  };
};

module.exports = {
  formatAnalyticsResponse,
};
