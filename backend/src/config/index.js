const environment = require('./environment');
const { initializeFirebase, admin } = require('./firebase');
const { initializeRazorpay, getRazorpayInstance } = require('./razorpay');

module.exports = {
  env: environment,
  initializeFirebase,
  admin,
  initializeRazorpay,
  getRazorpayInstance,
};
