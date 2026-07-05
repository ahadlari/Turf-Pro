const authRoutes = require('./routes/auth.routes');
const authService = require('./services/auth.service');
const authConstants = require('./constants/auth.constants');

module.exports = {
  routes: authRoutes,
  service: authService,
  constants: authConstants,
};
