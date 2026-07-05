const Razorpay = require('razorpay');
const env = require('./environment');

let razorpayInstance = null;

const initializeRazorpay = () => {
  if (razorpayInstance) {
    return razorpayInstance;
  }

  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    console.warn(
      '[WARNING] Razorpay credentials not configured. Payment features will not work.'
    );
    return null;
  }

  try {
    razorpayInstance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });

    return razorpayInstance;
  } catch (error) {
    console.error('[FATAL] Razorpay initialization failed:', error.message);
    throw error;
  }
};

const getRazorpayInstance = () => {
  if (!razorpayInstance) {
    return initializeRazorpay();
  }
  return razorpayInstance;
};

module.exports = { initializeRazorpay, getRazorpayInstance };
