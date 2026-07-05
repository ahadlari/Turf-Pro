import { apiClient } from './axios';
import { ApiResponse } from '@/types';
import { Location } from './turf.api';

const BASE_PATH = '/favorites';

export interface Favorite {
  id: string;
  customerId: string;
  turfId: string;
  createdAt: string;
  // Joined fields
  turfName?: string;
  turfImage?: string;
  turfRating?: number;
  turfLocation?: Location;
}

export const favoriteApi = {
  getMyFavorites: async (): Promise<ApiResponse<Favorite[]>> => {
    return apiClient.get(`${BASE_PATH}/me`);
  },

  addFavorite: async (turfId: string): Promise<ApiResponse<Favorite>> => {
    return apiClient.post(BASE_PATH, { turfId });
  },

  removeFavorite: async (turfId: string): Promise<ApiResponse<void>> => {
    return apiClient.delete(`${BASE_PATH}/${turfId}`);
  },
};
