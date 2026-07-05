export const APP_NAME = 'TurfBook Pro';
export const SUPPORT_EMAIL = 'support@turfbookpro.com';

export const ROUTES = {
  PUBLIC: {
    HOME: '/',
    TURF_LISTING: '/turfs',
    TURF_DETAILS: (id: string) => `/turfs/${id}`,
  },
  AUTH: {
    LOGIN: '/login',
    REGISTER_CUSTOMER: '/register',
    REGISTER_OWNER: '/owner/register',
  },
  CUSTOMER: {
    PROFILE: '/customer/profile',
    BOOKINGS: '/customer/bookings',
    WALLET: '/customer/wallet',
    FAVORITES: '/customer/favorites',
  },
  OWNER: {
    DASHBOARD: '/owner/dashboard',
    TURFS: '/owner/turfs',
    BOOKINGS: '/owner/bookings',
    WALLET: '/owner/wallet',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    OWNERS: '/admin/owners',
    TURFS: '/admin/turfs',
  },
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER_CUSTOMER: '/auth/register',
    REGISTER_OWNER: '/auth/register-owner',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
};

// Aligning with backend enums where needed for UI display
export const STATUS_COLORS = {
  Active: 'bg-green-100 text-green-800',
  Inactive: 'bg-gray-100 text-gray-800',
  Pending: 'bg-yellow-100 text-yellow-800',
  Approved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
  Suspended: 'bg-red-100 text-red-800',
  Archived: 'bg-gray-200 text-gray-600',
};
