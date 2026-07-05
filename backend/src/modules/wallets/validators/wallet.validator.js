const { z } = require('zod');

const addFundsSchema = z.object({
  amount: z.number().positive(),
  // For MVP, we'll just simulate adding funds. In a real app, this would hit Razorpay first.
});

module.exports = {
  addFundsSchema,
};
