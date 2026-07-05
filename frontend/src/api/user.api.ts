import { apiClient } from './axios';
import { CustomerProfile, ApiResponse } from '@/types';

const BASE_PATH = '/users';

export const userApi = {
  getProfile: async (): Promise<ApiResponse<CustomerProfile>> => {
    return apiClient.get(`${BASE_PATH}/profile`);
  },

  updateProfile: async (data: Partial<CustomerProfile>): Promise<ApiResponse<CustomerProfile>> => {
    return apiClient.patch(`${BASE_PATH}/profile`, data);
  },

  // Admin routes for users
  getAllUsers: async (params?: any): Promise<ApiResponse<CustomerProfile[]>> => {
    return apiClient.get(BASE_PATH, { params });
  },

  updateUserStatus: async (userId: string, status: string): Promise<ApiResponse<CustomerProfile>> => {
    return apiClient.patch(`${BASE_PATH}/${userId}/status`, { status });
  },
};
