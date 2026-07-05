import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/promotions';

export interface Promotion {
  id: string;
  code: string;
  discountPercentage: number;
  validFrom: string;
  validUntil: string;
  maxUses: number | null;
  usedCount: number;
  turfId: string | null;
  isActive: boolean;
}

export const promotionApi = {
  validatePromotion: async (code: string, turfId: string): Promise<ApiResponse<Promotion>> => {
    return apiClient.post(`${BASE_PATH}/validate`, { code, turfId });
  },

  createPromotion: async (data: any): Promise<ApiResponse<Promotion>> => {
    return apiClient.post(BASE_PATH, data);
  },

  getOwnerPromotions: async (): Promise<ApiResponse<Promotion[]>> => {
    return apiClient.get(`${BASE_PATH}/owner/me`);
  },
};
