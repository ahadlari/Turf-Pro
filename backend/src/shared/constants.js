const ROLES = {
  CUSTOMER: 'customer',
  OWNER: 'owner',
  ADMIN: 'superadmin',
};

const USER_STATUS = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
  ARCHIVED: 'Archived',
};

const OWNER_STATUS = {
  PENDING_REGISTRATION: 'Pending Registration',
  KYC_PENDING: 'KYC Pending',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  SUSPENDED: 'Suspended',
  ARCHIVED: 'Archived',
};

const OWNER_APPROVAL_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

const KYC_STATUS = {
  NOT_SUBMITTED: 'Not Submitted',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

const TURF_STATUS = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending Approval',
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  ARCHIVED: 'Archived',
};

const TURF_APPROVAL_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

const SLOT_STATUS = {
  AVAILABLE: 'Available',
  BOOKED: 'Booked',
  BLOCKED: 'Blocked',
  HOLD: 'Hold',
  MAINTENANCE: 'Maintenance',
  EXPIRED: 'Expired',
};

const BOOKING_STATUS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED_BY_CUSTOMER: 'Cancelled by Customer',
  CANCELLED_BY_OWNER: 'Cancelled by Owner',
  CANCELLED_BY_ADMIN: 'Cancelled by Admin',
  NO_SHOW: 'No Show',
  EXPIRED: 'Expired',
};

const PAYMENT_STATUS = {
  PENDING: 'Pending',
  AUTHORIZED: 'Authorized',
  CAPTURED: 'Captured',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially Refunded',
};

const PAYMENT_GATEWAY = {
  RAZORPAY: 'Razorpay',
  WALLET: 'Wallet',
  HYBRID: 'Hybrid',
};

const REFUND_STATUS = {
  INITIATED: 'Initiated',
  PROCESSING: 'Processing',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
};

const REFUND_TYPE = {
  FULL: 'Full',
  PARTIAL: 'Partial',
  WALLET_CREDIT: 'Wallet Credit',
};

const WALLET_STATUS = {
  ACTIVE: 'Active',
  FROZEN: 'Frozen',
  CLOSED: 'Closed',
};

const WALLET_TRANSACTION_TYPE = {
  CREDIT: 'Credit',
  DEBIT: 'Debit',
  REFUND: 'Refund',
  REWARD: 'Reward',
  REFERRAL: 'Referral',
  ADJUSTMENT: 'Adjustment',
  EXPIRY: 'Expiry',
};

const WALLET_TRANSACTION_STATUS = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  REVERSED: 'Reversed',
};

const PROMOTION_CAMPAIGN_TYPE = {
  COUPON: 'Coupon',
  BOOKING_REWARD: 'Booking Reward',
  REFERRAL: 'Referral',
};

const PROMOTION_STATUS = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  EXPIRED: 'Expired',
  ARCHIVED: 'Archived',
};

const DISCOUNT_TYPE = {
  FLAT: 'Flat',
  PERCENTAGE: 'Percentage',
};

const NOTIFICATION_TYPE = {
  IN_APP: 'In-App',
  EMAIL: 'Email',
  SMS: 'SMS',
  PUSH: 'Push',
};

const NOTIFICATION_STATUS = {
  PENDING: 'Pending',
  SENT: 'Sent',
  DELIVERED: 'Delivered',
  FAILED: 'Failed',
  READ: 'Read',
};

const NOTIFICATION_PRIORITY = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

const REVIEW_MODERATION_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  FLAGGED: 'Flagged',
};

const SUPPORT_TICKET_STATUS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  WAITING_ON_CUSTOMER: 'Waiting on Customer',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

const SUPPORT_TICKET_PRIORITY = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

const SUPPORT_TICKET_CATEGORY = {
  BOOKING: 'Booking',
  PAYMENT: 'Payment',
  REFUND: 'Refund',
  ACCOUNT: 'Account',
  TURF: 'Turf',
  TECHNICAL: 'Technical',
  OTHER: 'Other',
};

const AUDIT_ACTION = {
  CREATE: 'Create',
  UPDATE: 'Update',
  DELETE: 'Delete',
  APPROVE: 'Approve',
  REJECT: 'Reject',
  SUSPEND: 'Suspend',
  ACTIVATE: 'Activate',
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  PAYMENT: 'Payment',
  REFUND: 'Refund',
  CONFIGURATION_CHANGE: 'Configuration Change',
};

const AUDIT_ENTITY_TYPE = {
  USER: 'User',
  OWNER: 'Owner',
  TURF: 'Turf',
  BOOKING: 'Booking',
  PAYMENT: 'Payment',
  WALLET: 'Wallet',
  PROMOTION: 'Promotion',
  SETTING: 'Setting',
  SUPPORT_TICKET: 'Support Ticket',
};

const BUSINESS_ID_PREFIX = {
  USER: 'USR',
  OWNER: 'OWN',
  TURF: 'TRF',
  SLOT: 'SLT',
  BOOKING: 'BK',
  PAYMENT: 'PAY',
  WALLET: 'WAL',
  REFUND: 'RFD',
  SETTLEMENT: 'SET',
  TICKET: 'TKT',
  NOTIFICATION: 'NTF',
  REVIEW: 'REV',
  COUPON: 'CPN',
  CAMPAIGN: 'CMP',
};

const COLLECTIONS = {
  USERS: 'users',
  OWNERS: 'owners',
  TURFS: 'turfs',
  SLOTS: 'slots',
  BOOKINGS: 'bookings',
  BOOKING_SLOTS: 'booking_slots',
  PAYMENTS: 'payments',
  REFUNDS: 'refunds',
  WALLETS: 'wallets',
  WALLET_TRANSACTIONS: 'wallet_transactions',
  SETTLEMENTS: 'settlements',
  PROMOTION_CAMPAIGNS: 'promotion_campaigns',
  PROMOTIONS: 'promotions',
  COUPONS: 'coupons',
  BOOKING_REWARDS: 'booking_rewards',
  REFERRAL_CAMPAIGNS: 'referral_campaigns',
  USER_PROMOTIONS: 'user_promotions',
  NOTIFICATIONS: 'notifications',
  NOTIFICATION_TEMPLATES: 'notification_templates',
  ANNOUNCEMENTS: 'announcements',
  REVIEWS: 'reviews',
  FAVORITES: 'favorites',
  SUPPORT_TICKETS: 'support_tickets',
  FILE_METADATA: 'file_metadata',
  SETTINGS: 'settings',
  AUDIT_LOGS: 'audit_logs',
  ACTIVITY_LOGS: 'activity_logs',
  ANALYTICS_SNAPSHOTS: 'analytics_snapshots',
  SYSTEM_HEALTH: 'system_health',
  ID_COUNTERS: 'id_counters',
  PRICING_RULES: 'pricing_rules',
  CITIES: 'cities',
  SPORTS: 'sports',
  AMENITIES: 'amenities',
};

const SLOT_HOLD_DURATION_MINUTES = 10;
const MAX_ADVANCE_BOOKING_DAYS = 60;
const DEFAULT_SLOT_DURATION_MINUTES = 60;
const MAX_TURF_IMAGES = 15;
const MIN_TURF_IMAGES = 1;
const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 500;
const MAX_REVIEW_IMAGES = 3;
const DEFAULT_PAGINATION_LIMIT = 20;
const MAX_PAGINATION_LIMIT = 100;

module.exports = {
  ROLES,
  USER_STATUS,
  OWNER_STATUS,
  OWNER_APPROVAL_STATUS,
  KYC_STATUS,
  TURF_STATUS,
  TURF_APPROVAL_STATUS,
  SLOT_STATUS,
  BOOKING_STATUS,
  PAYMENT_STATUS,
  PAYMENT_GATEWAY,
  REFUND_STATUS,
  REFUND_TYPE,
  WALLET_STATUS,
  WALLET_TRANSACTION_TYPE,
  WALLET_TRANSACTION_STATUS,
  PROMOTION_CAMPAIGN_TYPE,
  PROMOTION_STATUS,
  DISCOUNT_TYPE,
  NOTIFICATION_TYPE,
  NOTIFICATION_STATUS,
  NOTIFICATION_PRIORITY,
  REVIEW_MODERATION_STATUS,
  SUPPORT_TICKET_STATUS,
  SUPPORT_TICKET_PRIORITY,
  SUPPORT_TICKET_CATEGORY,
  AUDIT_ACTION,
  AUDIT_ENTITY_TYPE,
  BUSINESS_ID_PREFIX,
  COLLECTIONS,
  SLOT_HOLD_DURATION_MINUTES,
  MAX_ADVANCE_BOOKING_DAYS,
  DEFAULT_SLOT_DURATION_MINUTES,
  MAX_TURF_IMAGES,
  MIN_TURF_IMAGES,
  MIN_REVIEW_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_IMAGES,
  DEFAULT_PAGINATION_LIMIT,
  MAX_PAGINATION_LIMIT,
};
