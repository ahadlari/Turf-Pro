export type Role = 'customer' | 'owner' | 'admin' | 'superadmin';

export interface User {
  id: string;
  authUid: string;
  email: string;
  phone: string;
  role: Role;
  status: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile extends User {
  fullName: string;
  profileImage?: string;
  cityId?: string;
  walletId?: string;
}

export interface OwnerProfile extends User {
  fullName: string;
  businessName: string;
  profileImage?: string;
  kycStatus: string;
  approvalStatus: string;
  commissionRate: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  pagination?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: boolean;
  message: string;
  errorCode: string;
  errors?: ValidationError[];
  timestamp: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedRequest {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDesc?: boolean;
}
