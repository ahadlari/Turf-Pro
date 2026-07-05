import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/bookings';

export interface Booking {
  id: string;
  customerId: string;
  ownerId: string;
  turfId: string;
  slotId: string;
  turfName: string;
  date: string;
  startTime: string;
  endTime: string;
  amount: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
}

export const bookingApi = {
  createBooking: async (data: { slotId: string }): Promise<ApiResponse<Booking>> => {
    return apiClient.post(BASE_PATH, data);
  },

  getMyBookings: async (): Promise<ApiResponse<Booking[]>> => {
    return apiClient.get(`${BASE_PATH}/customer/me`);
  },

  getOwnerBookings: async (): Promise<ApiResponse<Booking[]>> => {
    return apiClient.get(`${BASE_PATH}/owner/me`);
  },

  cancelBooking: async (bookingId: string, reason: string): Promise<ApiResponse<Booking>> => {
    return apiClient.patch(`${BASE_PATH}/${bookingId}/status`, { status: 'CANCELLED', reason });
  },
};
