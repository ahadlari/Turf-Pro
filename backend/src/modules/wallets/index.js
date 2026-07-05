const walletRoutes = require('./routes/wallet.routes');
const walletService = require('./services/wallet.service');

module.exports = {
  routes: walletRoutes,
  service: walletService,
};
