const { z } = require('zod');

const createReviewSchema = z.object({
  turfId: z.string(),
  bookingId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(500).optional(),
});

module.exports = {
  createReviewSchema,
};
