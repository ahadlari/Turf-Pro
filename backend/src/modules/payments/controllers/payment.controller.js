const paymentService = require('../services/payment.service');
const { sendSuccess } = require('../../../shared');

const createOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;
    const order = await paymentService.createOrder(req.user.id, bookingId);
    return sendSuccess(res, order, 'Razorpay order created successfully.');
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const booking = await paymentService.verifyPayment(req.user.id, req.body);
    return sendSuccess(res, booking, 'Payment verified and booking confirmed.');
  } catch (error) {
    next(error);
  }
};

const confirmFreeBooking = async (req, res, next) => {
  try {
    const { bookingId, promoCode } = req.body;
    const booking = await paymentService.confirmFreeBooking(req.user.id, bookingId, promoCode);
    return sendSuccess(res, booking, 'Free booking confirmed successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  confirmFreeBooking,
};
