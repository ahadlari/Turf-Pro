import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '@/api/booking.api';
import { turfApi } from '@/api/turf.api';
import { formatCurrency } from '@/utils/helpers';
import toast from 'react-hot-toast';

export const ManageBookings = () => {
  const queryClient = useQueryClient();
  const [selectedTurfId, setSelectedTurfId] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  const { data: turfsResponse } = useQuery({
    queryKey: ['ownerTurfs'],
    queryFn: () => turfApi.getMyTurfs(),
  });
  
  const turfs = turfsResponse?.data || [];

  const { data: response, isLoading } = useQuery({
    queryKey: ['ownerBookings'],
    queryFn: () => bookingApi.getOwnerBookings(),
  });

  const allBookings = response?.data || [];

  // Client-side filtering for owner
  const filteredBookings = allBookings.filter(b => {
    if (selectedTurfId !== 'all' && b.turfId !== selectedTurfId) return false;
    if (dateFilter && b.date !== dateFilter) return false;
    return true;
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingApi.cancelBooking(bookingId, 'Owner initiated cancellation'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ownerBookings'] });
      toast.success('Booking cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to cancel booking');
    }
  });

  const handleCancel = (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this customer booking? They will be notified and refunded.')) {
      cancelMutation.mutate(bookingId);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200 shadow-sm">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Confirmed
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-200 shadow-sm">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Pending
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 shadow-sm">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border border-gray-200 shadow-sm">
            {status}
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-64 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="card h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl md:text-3xl font-extrabold leading-7 text-navy-900 tracking-tight">
            Manage Bookings
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            View and manage customer bookings across all your turfs in real-time.
          </p>
        </div>
        
        <div className="mt-4 flex flex-col sm:flex-row sm:space-x-3 md:mt-0 gap-3 sm:gap-0">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <select 
              value={selectedTurfId}
              onChange={(e) => setSelectedTurfId(e.target.value)}
              className="input-field pl-10 py-2.5 bg-white font-medium text-navy-900 shadow-sm border-navy-200"
              aria-label="Filter by Turf"
            >
              <option value="all">All Turfs</option>
              {turfs.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          
          <div className="relative flex">
            <input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field py-2.5 bg-white font-medium text-navy-900 shadow-sm border-navy-200"
              title="Filter by date"
            />
            {dateFilter && (
              <button 
                onClick={() => setDateFilter('')} 
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-navy-100 text-navy-500 rounded-full hover:bg-navy-200 transition-colors"
                title="Clear date"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden border border-navy-200 shadow-sm bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-navy-200">
            <thead className="bg-navy-50">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Turf / Customer
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-navy-100">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-primary-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-navy-900">
                        {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="text-sm text-primary-600 font-semibold mt-0.5">
                        {booking.startTime} - {booking.endTime}
                      </span>
                      <span className="text-xs font-mono text-navy-400 mt-1 bg-navy-50 px-1.5 py-0.5 rounded border border-navy-100 w-fit">
                        ID: {booking.id.slice(-6)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-navy-900 line-clamp-1">{booking.turfName}</span>
                      <span className="text-xs text-navy-500 flex items-center mt-1">
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        ID: {booking.customerId.slice(-6)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-navy-900 bg-green-50 text-green-700 px-2.5 py-1 rounded-lg border border-green-100 w-fit">
                      {formatCurrency(booking.amount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(booking.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {(booking.status === 'CONFIRMED' || booking.status === 'PENDING') ? (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancelMutation.isPending}
                        className="inline-flex items-center text-red-600 hover:text-red-900 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 border border-transparent hover:border-red-200"
                      >
                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Cancel
                      </button>
                    ) : (
                      <span className="text-navy-300 text-xs italic">No actions</span>
                    )}
                  </td>
                </tr>
              ))}
              
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-navy-50 text-navy-300 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <p className="text-base font-semibold text-navy-900 mb-1">No bookings found</p>
                      <p className="text-sm text-navy-500">Adjust your filters or date selection to see results.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
