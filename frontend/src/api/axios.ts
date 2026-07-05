import axios from 'axios';
import toast from 'react-hot-toast';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // If we use cookies later
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('turfbook_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const originalRequest = error.config;
    
    // Check if error response exists
    if (!error.response) {
      toast.error('Network error. Please check your connection.');
      return Promise.reject(error);
    }

    const { status, data } = error.response;
    
    // Standard error format from backend
    const errorMessage = data?.message || 'An unexpected error occurred.';

    // Handle 401 Unauthorized globally
    if (status === 401 && !originalRequest._retry) {
      // In a real app, you might try to refresh the token here.
      // For now, we'll just log out if it's not the login endpoint itself
      if (!originalRequest.url?.includes('/auth/login')) {
         localStorage.removeItem('turfbook_access_token');
         // Use a custom event to notify AuthContext, or handle navigation differently
         window.dispatchEvent(new Event('auth-unauthorized'));
      }
    }

    // Handle 403 Forbidden
    if (status === 403) {
      toast.error('You do not have permission to perform this action.');
    }

    // Return the formatted error from the backend so components can handle it
    return Promise.reject(data);
  }
);
