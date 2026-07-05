const { z } = require('zod');
const { BOOKING_STATUS } = require('../../../shared');

const createBookingSchema = z.object({
  slotId: z.string(),
  // For MVP, we pass final amounts to mock a checkout, but a real app
  // would calculate this server-side based on the slot price.
  // We'll trust the server calc, but client sends intent.
});

const updateBookingStatusSchema = z.object({
  status: z.enum([BOOKING_STATUS.CANCELLED]),
  reason: z.string().optional(),
});

module.exports = {
  createBookingSchema,
  updateBookingStatusSchema,
};
