const { z } = require('zod');
const { SLOT_STATUS } = require('../../../shared');

const slotGenerateSchema = z.object({
  turfId: z.string(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM'),
  durationMinutes: z.number().int().min(30).default(60),
  priceMultiplier: z.number().positive().default(1.0),
});

const slotUpdateStatusSchema = z.object({
  status: z.enum([SLOT_STATUS.AVAILABLE, SLOT_STATUS.BLOCKED]),
});

const getSlotsQuerySchema = z.object({
  turfId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').optional(),
  status: z.enum(Object.values(SLOT_STATUS)).optional(),
});

module.exports = {
  slotGenerateSchema,
  slotUpdateStatusSchema,
  getSlotsQuerySchema,
};
