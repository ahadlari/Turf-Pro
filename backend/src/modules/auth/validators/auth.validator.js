const { z } = require('zod');
const { ROLES } = require('../../../shared');

const loginSchema = z.object({
  idToken: z.string().min(1, 'Firebase ID Token is required.'),
});

const registerCustomerSchema = z.object({
  idToken: z.string().min(1, 'Firebase ID Token is required.'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Invalid Indian phone number format (+91XXXXXXXXXX).'),
  cityId: z.string().optional(),
});

const registerOwnerSchema = z.object({
  idToken: z.string().min(1, 'Firebase ID Token is required.'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Invalid Indian phone number format (+91XXXXXXXXXX).'),
  businessName: z.string().min(2, 'Business name must be at least 2 characters.'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required.'),
});

module.exports = {
  loginSchema,
  registerCustomerSchema,
  registerOwnerSchema,
  refreshTokenSchema,
};
