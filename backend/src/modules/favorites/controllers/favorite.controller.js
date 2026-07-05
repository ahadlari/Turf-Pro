const favoriteService = require('../services/favorite.service');
const { formatFavoriteResponse, formatFavoriteList } = require('../dto/favorite.dto');
const { sendSuccess, sendCreated } = require('../../../shared');

const addFavorite = async (req, res, next) => {
  try {
    const { turfId } = req.body;
    const favorite = await favoriteService.addFavorite(req.user.id, turfId);
    return sendCreated(res, formatFavoriteResponse(favorite), 'Added to favorites.');
  } catch (error) {
    next(error);
  }
};

const removeFavorite = async (req, res, next) => {
  try {
    const { turfId } = req.params;
    await favoriteService.removeFavorite(req.user.id, turfId);
    return sendSuccess(res, null, 'Removed from favorites.');
  } catch (error) {
    next(error);
  }
};

const getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await favoriteService.getMyFavorites(req.user.id);
    return sendSuccess(res, formatFavoriteList(favorites), 'Favorites retrieved.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  getMyFavorites,
};
