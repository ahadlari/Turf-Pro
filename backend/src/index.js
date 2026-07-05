const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const { env, initializeFirebase, initializeRazorpay } = require('./config');
const { createModuleLogger } = require('./infrastructure/logger');
const { routes: authRoutes } = require('./modules/auth');
const { routes: userRoutes } = require('./modules/users');
const { routes: ownerRoutes } = require('./modules/owners');
const {
  errorHandler,
  notFoundHandler,
  requestLogger,
  globalRateLimiter,
} = require('./middleware');

const logger = createModuleLogger('Server');

const app = express();

initializeFirebase();
initializeRazorpay();

env.validate();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.use(requestLogger);
app.use(globalRateLimiter);

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TurfBook Pro API is running.',
    data: {
      version: '1.0.0',
      environment: env.NODE_ENV,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

const registerRoutes = () => {
  try {
    app.use('/api/v1/auth', authRoutes);
    app.use('/api/v1/users', userRoutes);
    app.use('/api/v1/owners', ownerRoutes);

    const turfRoutes = require('./modules/turfs/routes/turf.routes');
    app.use('/api/v1/turfs', turfRoutes);

    const slotRoutes = require('./modules/slots/routes/slot.routes');
    app.use('/api/v1/slots', slotRoutes);

    const bookingRoutes = require('./modules/bookings/routes/booking.routes');
    app.use('/api/v1/bookings', bookingRoutes);

    const paymentRoutes = require('./modules/payments/routes/payment.routes');
    app.use('/api/v1/payments', paymentRoutes);

    const walletRoutes = require('./modules/wallet/routes/wallet.routes');
    app.use('/api/v1/wallet', walletRoutes);

    const promotionRoutes = require('./modules/promotions/routes/promotion.routes');
    app.use('/api/v1/promotions', promotionRoutes);

    const notificationRoutes = require('./modules/notifications/routes/notification.routes');
    app.use('/api/v1/notifications', notificationRoutes);

    const reviewRoutes = require('./modules/reviews/routes/review.routes');
    app.use('/api/v1/reviews', reviewRoutes);

    const favoriteRoutes = require('./modules/favorites/routes/favorite.routes');
    app.use('/api/v1/favorites', favoriteRoutes);

    const supportRoutes = require('./modules/support/routes/support.routes');
    app.use('/api/v1/support', supportRoutes);

    const adminRoutes = require('./modules/admin/routes/admin.routes');
    app.use('/api/v1/admin', adminRoutes);

    const analyticsRoutes = require('./modules/analytics/routes/analytics.routes');
    app.use('/api/v1/analytics', analyticsRoutes);

    const settingsRoutes = require('./modules/settings/routes/settings.routes');
    app.use('/api/v1/settings', settingsRoutes);

    logger.info('All module routes registered successfully.');
  } catch (error) {
    logger.warn(`Some module routes not yet available: ${error.message}`);
  }
};

registerRoutes();

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = env.PORT;

app.listen(PORT, () => {
  logger.info(`TurfBook Pro API server started`, {
    port: PORT,
    environment: env.NODE_ENV,
    apiVersion: env.API_VERSION,
    url: `http://localhost:${PORT}/api/v1/health`,
  });
});

module.exports = app;
