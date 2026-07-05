const favoriteRoutes = require('./routes/favorite.routes');
const favoriteService = require('./services/favorite.service');

module.exports = {
  routes: favoriteRoutes,
  service: favoriteService,
};
