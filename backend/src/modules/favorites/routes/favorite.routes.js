const express = require('express');
const router = express.Router();

const favoriteController = require('../controllers/favorite.controller');
const { addFavoriteSchema } = require('../validators/favorite.validator');
const { validateBody, authenticate, authorize } = require('../../../middleware');
const { ROLES } = require('../../../shared');

// Only customers can have favorites
router.use(authenticate, authorize(ROLES.CUSTOMER));

router.get('/me', favoriteController.getMyFavorites);

router.post(
  '/',
  validateBody(addFavoriteSchema),
  favoriteController.addFavorite
);

router.delete('/:turfId', favoriteController.removeFavorite);

module.exports = router;
