const { z } = require('zod');

const verifyTurfSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  rejectionReason: z.string().optional(),
});

module.exports = {
  verifyTurfSchema,
};
