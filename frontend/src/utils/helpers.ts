import { format, parseISO } from 'date-fns';
import { type ClassValue, clsx } from 'clsx';
// No tailwind-merge here as we are not using generic tailwind utility classes heavily yet, 
// but can be added if needed for complex components.

/**
 * Formats a currency amount into Indian Rupees (INR)
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formats an ISO date string into a readable format (e.g., "12 Oct 2026")
 */
export const formatDate = (dateString: string, formatStr: string = 'dd MMM yyyy'): string => {
  if (!dateString) return '';
  try {
    return format(parseISO(dateString), formatStr);
  } catch (error) {
    console.error('Invalid date string:', dateString);
    return dateString;
  }
};

/**
 * Utility function to merge tailwind classes safely (if we add tailwind-merge later, wrap clsx)
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Extracts a readable error message from an API response error object
 */
export const getErrorMessage = (error: any, defaultMessage = 'An unexpected error occurred'): string => {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.response?.data?.message) return error.response.data.message;
  return defaultMessage;
};
