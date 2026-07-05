const ownerRoutes = require('./routes/owner.routes');
const ownerService = require('./services/owner.service');

module.exports = {
  routes: ownerRoutes,
  service: ownerService,
};
