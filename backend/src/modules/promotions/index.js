const promotionRoutes = require('./routes/promotion.routes');
const promotionService = require('./services/promotion.service');

module.exports = {
  routes: promotionRoutes,
  service: promotionService,
};
