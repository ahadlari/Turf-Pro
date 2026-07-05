import { apiClient } from './axios';
import { OwnerProfile, ApiResponse } from '@/types';

const BASE_PATH = '/owners';

export const ownerApi = {
  getProfile: async (): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.get(`${BASE_PATH}/profile`);
  },

  updateProfile: async (data: Partial<OwnerProfile>): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.patch(`${BASE_PATH}/profile`, data);
  },

  submitKyc: async (data: any): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.post(`${BASE_PATH}/kyc`, data);
  },

  // Admin routes for owners
  getAllOwners: async (params?: any): Promise<ApiResponse<OwnerProfile[]>> => {
    return apiClient.get(BASE_PATH, { params });
  },

  getOwnerById: async (ownerId: string): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.get(`${BASE_PATH}/${ownerId}`);
  },

  approveOwner: async (ownerId: string): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.post(`${BASE_PATH}/${ownerId}/approve`);
  },

  rejectOwner: async (ownerId: string, reason: string): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.post(`${BASE_PATH}/${ownerId}/reject`, { reason });
  },

  updateOwnerStatus: async (ownerId: string, status: string, reason?: string): Promise<ApiResponse<OwnerProfile>> => {
    return apiClient.patch(`${BASE_PATH}/${ownerId}/status`, { status, reason });
  },
};
