const { z } = require('zod');

const createPromotionSchema = z.object({
  code: z.string().min(3).max(15).toUpperCase(),
  discountPercentage: z.number().min(1).max(100),
  validFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  validUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  maxUses: z.number().int().positive().optional(),
  turfId: z.string().optional(), // If null, global promotion (admin only)
});

const validatePromotionSchema = z.object({
  code: z.string(),
  turfId: z.string(),
});

module.exports = {
  createPromotionSchema,
  validatePromotionSchema,
};
