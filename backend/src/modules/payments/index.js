const paymentRoutes = require('./routes/payment.routes');
const paymentService = require('./services/payment.service');

module.exports = {
  routes: paymentRoutes,
  service: paymentService,
};
