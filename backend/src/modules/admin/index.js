const adminRoutes = require('./routes/admin.routes');
const adminService = require('./services/admin.service');

module.exports = {
  routes: adminRoutes,
  service: adminService,
};
