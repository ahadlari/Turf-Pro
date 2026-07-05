const userRoutes = require('./routes/user.routes');
const userService = require('./services/user.service');

module.exports = {
  routes: userRoutes,
  service: userService,
};
