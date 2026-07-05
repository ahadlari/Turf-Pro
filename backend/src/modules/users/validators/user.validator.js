const { z } = require('zod');

const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').optional(),
  cityId: z.string().optional(),
  profileImage: z.string().url('Invalid image URL.').optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['Active', 'Inactive', 'Suspended', 'Archived']),
});

module.exports = {
  updateProfileSchema,
  updateStatusSchema,
};
