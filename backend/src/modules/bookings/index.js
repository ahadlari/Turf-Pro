const bookingRoutes = require('./routes/booking.routes');
const bookingService = require('./services/booking.service');

module.exports = {
  routes: bookingRoutes,
  service: bookingService,
};
