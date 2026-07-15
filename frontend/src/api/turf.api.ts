import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/turfs';

export interface Location {
  address: string;
  cityId: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface Facility {
  id: string;
  name: string;
  icon?: string;
}

export interface TurfImage {
  url: string;
  isPrimary: boolean;
}

export interface Turf {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  location: Location;
  facilities: Facility[];
  images: TurfImage[];
  rules: string[];
  basePricePerHour: number;
  rating: number;
  totalReviews: number;
  isActive: boolean;
  isVerified: boolean;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  sportTypes?: string[];
  turfType?: string;
  groundSize?: string;
  numberOfPlayers?: string;
  amenities?: {
    parking?: boolean;
    washroom?: boolean;
    lighting?: boolean;
    drinkingWater?: boolean;
    changingRoom?: boolean;
  };
  workingDays?: string[];
  openingTime?: string;
  closingTime?: string;
  contactNumber?: string;
}

export const turfApi = {
  // Public
  searchTurfs: async (params?: any): Promise<ApiResponse<Turf[]>> => {
    return apiClient.get(`${BASE_PATH}/search`, { params });
  },

  getTurfById: async (turfId: string): Promise<ApiResponse<Turf>> => {
    return apiClient.get(`${BASE_PATH}/${turfId}`);
  },

  // Owner
  createTurf: async (data: Partial<Turf>): Promise<ApiResponse<Turf>> => {
    return apiClient.post(BASE_PATH, data);
  },

  updateTurf: async (turfId: string, data: Partial<Turf>): Promise<ApiResponse<Turf>> => {
    return apiClient.patch(`${BASE_PATH}/${turfId}`, data);
  },

  getMyTurfs: async (): Promise<ApiResponse<Turf[]>> => {
    return apiClient.get(`${BASE_PATH}/owner/me`);
  },

  // Admin
  verifyTurf: async (turfId: string): Promise<ApiResponse<Turf>> => {
    return apiClient.post(`${BASE_PATH}/${turfId}/verify`);
  },
};
