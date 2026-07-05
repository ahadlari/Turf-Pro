import { apiClient } from './axios';
import { API_ENDPOINTS } from '@/utils/constants';
import { ApiResponse, User } from '@/types';

export interface AuthResponseData {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export const authApi = {
  login: async (idToken: string): Promise<ApiResponse<AuthResponseData>> => {
    return apiClient.post(API_ENDPOINTS.AUTH.LOGIN, { idToken });
  },

  registerCustomer: async (data: {
    idToken: string;
    fullName: string;
    phone: string;
    cityId?: string;
  }): Promise<ApiResponse<AuthResponseData>> => {
    return apiClient.post(API_ENDPOINTS.AUTH.REGISTER_CUSTOMER, data);
  },

  registerOwner: async (data: {
    idToken: string;
    fullName: string;
    phone: string;
    businessName: string;
  }): Promise<ApiResponse<AuthResponseData>> => {
    return apiClient.post(API_ENDPOINTS.AUTH.REGISTER_OWNER, data);
  },

  logout: async (): Promise<ApiResponse<null>> => {
    return apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  },
};
