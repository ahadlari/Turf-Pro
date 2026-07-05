const formatFavoriteResponse = (favorite) => {
  return {
    id: favorite.id,
    customerId: favorite.customerId,
    turfId: favorite.turfId,
    createdAt: favorite.createdAt,
    // Joined data if we do aggregation
    turfName: favorite.turfName || null,
    turfImage: favorite.turfImage || null,
    turfRating: favorite.turfRating || null,
    turfLocation: favorite.turfLocation || null,
  };
};

const formatFavoriteList = (favorites) => {
  return favorites.map(formatFavoriteResponse);
};

module.exports = {
  formatFavoriteResponse,
  formatFavoriteList,
};
