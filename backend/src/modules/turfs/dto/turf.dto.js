const formatTurfResponse = (turf) => {
  return {
    id: turf.id,
    ownerId: turf.ownerId,
    name: turf.name,
    description: turf.description,
    location: turf.location,
    facilities: turf.facilities,
    images: turf.images,
    rules: turf.rules,
    basePricePerHour: turf.basePricePerHour,
    rating: turf.rating || 0,
    totalReviews: turf.totalReviews || 0,
    isActive: turf.isActive,
    isVerified: turf.isVerified,
    createdAt: turf.createdAt,
    updatedAt: turf.updatedAt,
  };
};

const formatTurfList = (turfs, pagination) => {
  return {
    data: turfs.map(formatTurfResponse),
    pagination,
  };
};

module.exports = {
  formatTurfResponse,
  formatTurfList,
};
