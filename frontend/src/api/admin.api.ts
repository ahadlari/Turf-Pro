import { apiClient } from './axios';
import { ApiResponse } from '@/types';
import { Turf } from './turf.api';
import { Booking } from './booking.api';

const BASE_PATH = '/admin';

export interface GlobalAnalytics {
  totalUsers: number;
  totalTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: Booking[];
}

export const adminApi = {
  getAnalytics: async (): Promise<ApiResponse<GlobalAnalytics>> => {
    return apiClient.get(`${BASE_PATH}/analytics`);
  },

  getPendingTurfs: async (): Promise<ApiResponse<Turf[]>> => {
    return apiClient.get(`${BASE_PATH}/turfs/pending`);
  },

  verifyTurf: async (turfId: string, status: 'APPROVED' | 'REJECTED', rejectionReason?: string): Promise<ApiResponse<Turf>> => {
    return apiClient.post(`${BASE_PATH}/turfs/${turfId}/verify`, { status, rejectionReason });
  },
};
