const { z } = require('zod');

const createOrderSchema = z.object({
  bookingId: z.string(),
});

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

const confirmFreeSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  promoCode: z.string().min(1, 'Promo code is required'),
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
  confirmFreeSchema,
};
