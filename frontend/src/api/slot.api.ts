import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/slots';

export interface Slot {
  id: string;
  turfId: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'AVAILABLE' | 'BOOKED' | 'BLOCKED' | 'HELD';
}

export const slotApi = {
  getSlots: async (params: { turfId: string; date?: string; startDate?: string; endDate?: string }): Promise<ApiResponse<Slot[]>> => {
    return apiClient.get(BASE_PATH, { params });
  },

  generateSlots: async (data: {
    turfId: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    priceMultiplier: number;
  }): Promise<ApiResponse<Slot[]>> => {
    return apiClient.post(`${BASE_PATH}/generate`, data);
  },

  updateSlotStatus: async (slotId: string, status: 'AVAILABLE' | 'BLOCKED'): Promise<ApiResponse<Slot>> => {
    return apiClient.patch(`${BASE_PATH}/${slotId}/status`, { status });
  },
};
