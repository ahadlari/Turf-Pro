import { apiClient } from './axios';
import { ApiResponse } from '@/types';
import { Booking } from './booking.api';

const BASE_PATH = '/payments';

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  notes: any;
  created_at: number;
}

export const paymentApi = {
  createOrder: async (bookingId: string): Promise<ApiResponse<RazorpayOrder>> => {
    return apiClient.post(`${BASE_PATH}/order`, { bookingId });
  },

  verifyPayment: async (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<ApiResponse<Booking>> => {
    return apiClient.post(`${BASE_PATH}/verify`, data);
  },

  confirmFreeBooking: async (data: {
    bookingId: string;
    promoCode: string;
  }): Promise<ApiResponse<Booking>> => {
    return apiClient.post(`${BASE_PATH}/confirm-free`, data);
  },
};
