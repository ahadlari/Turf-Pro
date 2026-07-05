import { apiClient } from './axios';
import { ApiResponse } from '@/types';

const BASE_PATH = '/wallets';

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  description: string;
  referenceId: string | null;
  createdAt: string;
}

export const walletApi = {
  getMyWallet: async (): Promise<ApiResponse<Wallet>> => {
    return apiClient.get(`${BASE_PATH}/me`);
  },

  getMyTransactions: async (): Promise<ApiResponse<WalletTransaction[]>> => {
    return apiClient.get(`${BASE_PATH}/me/transactions`);
  },

  addFunds: async (amount: number): Promise<ApiResponse<Wallet>> => {
    return apiClient.post(`${BASE_PATH}/me/add-funds`, { amount });
  },
};
