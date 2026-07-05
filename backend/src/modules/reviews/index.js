const reviewRoutes = require('./routes/review.routes');
const reviewService = require('./services/review.service');

module.exports = {
  routes: reviewRoutes,
  service: reviewService,
};
