import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/reviews';

export interface Review {
  id: string;
  turfId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export const reviewApi = {
  getTurfReviews: async (turfId: string, limit: number = 20): Promise<ApiResponse<Review[]>> => {
    return apiClient.get(`${BASE_PATH}/turf/${turfId}`, { params: { limit } });
  },

  addReview: async (data: {
    turfId: string;
    bookingId: string;
    rating: number;
    comment?: string;
  }): Promise<ApiResponse<Review>> => {
    return apiClient.post(BASE_PATH, data);
  },
};
