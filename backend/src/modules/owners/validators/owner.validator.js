const { z } = require('zod');
const { KYC_STATUS, OWNER_APPROVAL_STATUS, OWNER_STATUS } = require('../../../shared');

const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').optional(),
  profileImage: z.string().url('Invalid image URL.').optional(),
});

const bankAccountSchema = z.object({
  accountHolderName: z.string().min(2, 'Account holder name is required.'),
  accountNumber: z.string().min(9, 'Valid account number is required.'),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code format.'),
  bankName: z.string().min(2, 'Bank name is required.'),
});

const kycSubmitSchema = z.object({
  businessPan: z.string().optional(),
  gstNumber: z.string().optional(),
  address: z.object({
    line1: z.string().min(5),
    line2: z.string().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
  }),
  documents: z.array(z.object({
    type: z.string(),
    url: z.string().url(),
  })).min(1, 'At least one KYC document is required.'),
  bankAccount: bankAccountSchema,
});

const adminApproveRejectSchema = z.object({
  reason: z.string().optional(), // Used for rejection
});

const adminUpdateStatusSchema = z.object({
  status: z.enum(Object.values(OWNER_STATUS)),
  reason: z.string().optional(),
});

module.exports = {
  updateProfileSchema,
  kycSubmitSchema,
  adminApproveRejectSchema,
  adminUpdateStatusSchema,
};
