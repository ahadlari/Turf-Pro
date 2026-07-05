import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { formatCurrency } from '@/utils/helpers';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const queryClient = useQueryClient();

  const { data: analyticsResponse, isLoading: isLoadingAnalytics } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: () => adminApi.getAnalytics(),
  });

  const { data: pendingTurfsResponse, isLoading: isLoadingTurfs } = useQuery({
    queryKey: ['adminPendingTurfs'],
    queryFn: () => adminApi.getPendingTurfs(),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ turfId, status, rejectionReason }: { turfId: string, status: 'APPROVED' | 'REJECTED', rejectionReason?: string }) => 
      adminApi.verifyTurf(turfId, status, rejectionReason),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['adminPendingTurfs'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
      toast.success(`Turf has been ${res.data.status?.toLowerCase() || status.toLowerCase()}`);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update turf verification status');
    }
  });

  const handleVerify = (turfId: string, status: 'APPROVED' | 'REJECTED') => {
    let rejectionReason;
    if (status === 'REJECTED') {
      rejectionReason = window.prompt('Please provide a reason for rejection:');
      if (!rejectionReason) return; // Cancelled
    }

    if (window.confirm(`Are you sure you want to ${status} this turf?`)) {
      verifyMutation.mutate({ turfId, status, rejectionReason });
    }
  };

  const analytics = analyticsResponse?.data;
  const pendingTurfs = pendingTurfsResponse?.data || [];

  if (isLoadingAnalytics || isLoadingTurfs) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-64 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-navy-100 rounded-xl animate-pulse" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-6 w-48 bg-navy-100 animate-pulse rounded mb-4" />
            {[1, 2].map(i => <div key={i} className="h-48 bg-navy-100 rounded-xl animate-pulse" />)}
          </div>
          <div className="space-y-4">
            <div className="h-6 w-48 bg-navy-100 animate-pulse rounded mb-4" />
            <div className="h-96 bg-navy-100 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold leading-7 text-navy-900 tracking-tight">
          Superadmin Dashboard
        </h2>
        <p className="mt-2 text-sm text-navy-500">
          Global platform analytics and moderation controls.
        </p>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-10">
        <div className="card p-6 bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-lg transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="text-primary-100 text-sm font-semibold uppercase tracking-wider">Total Users</div>
            <div className="p-2 bg-white/20 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold">{analytics?.totalUsers || 0}</div>
        </div>
        
        <div className="card p-6 border border-navy-100 bg-white shadow-sm transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="text-navy-500 text-sm font-semibold uppercase tracking-wider">Total Turfs</div>
            <div className="p-2 bg-navy-50 text-navy-500 rounded-lg">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-navy-900">{analytics?.totalTurfs || 0}</div>
        </div>
        
        <div className="card p-6 border border-navy-100 bg-white shadow-sm transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="text-navy-500 text-sm font-semibold uppercase tracking-wider">Total Bookings</div>
            <div className="p-2 bg-accent-50 text-accent-500 rounded-lg">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 text-4xl font-extrabold text-navy-900">{analytics?.totalBookings || 0}</div>
        </div>
        
        <div className="card p-6 bg-gradient-to-br from-green-500 to-green-700 text-white shadow-lg transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex justify-between items-start">
            <div className="text-green-100 text-sm font-semibold uppercase tracking-wider">Total Revenue</div>
            <div className="p-2 bg-white/20 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 text-3xl font-extrabold">{formatCurrency(analytics?.totalRevenue || 0)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Turfs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-navy-900 flex items-center">
              <svg className="w-5 h-5 mr-2 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Pending Turf Verifications
            </h3>
            <span className="bg-navy-100 text-navy-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {pendingTurfs.length} action{pendingTurfs.length !== 1 && 's'} required
            </span>
          </div>
          
          {pendingTurfs.length > 0 ? (
            <div className="space-y-4">
              {pendingTurfs.map((turf) => (
                <div key={turf.id} className="card p-6 border border-yellow-200 bg-yellow-50/50 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-5">
                    <div>
                      <h4 className="text-lg font-bold text-navy-900 mb-1">{turf.name}</h4>
                      <p className="text-sm text-navy-600 flex items-start">
                        <svg className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {turf.location.address}
                      </p>
                    </div>
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 flex items-center w-fit">
                      <div className="w-2 h-2 rounded-full bg-yellow-500 mr-1.5 animate-pulse"></div>
                      Awaiting Approval
                    </span>
                  </div>
                  
                  <div className="bg-white rounded-xl p-4 border border-navy-100 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div>
                      <span className="text-navy-400 text-xs font-bold uppercase tracking-wider block mb-1">Owner ID</span>
                      <span className="font-mono text-sm text-navy-900 bg-navy-50 px-2 py-1 rounded">{turf.ownerId}</span>
                    </div>
                    <div>
                      <span className="text-navy-400 text-xs font-bold uppercase tracking-wider block mb-1">Base Price</span>
                      <span className="font-bold text-navy-900">{formatCurrency(turf.basePricePerHour)} <span className="text-xs font-normal text-navy-500">/ hr</span></span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 pt-2">
                    <button 
                      onClick={() => handleVerify(turf.id, 'APPROVED')}
                      disabled={verifyMutation.isPending}
                      className="btn btn-primary bg-green-600 hover:bg-green-700 border-transparent shadow-sm flex items-center justify-center flex-1"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Approve Listing
                    </button>
                    <button 
                      onClick={() => handleVerify(turf.id, 'REJECTED')}
                      disabled={verifyMutation.isPending}
                      className="btn btn-outline border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 flex items-center justify-center flex-1"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-12 text-center border-dashed border-2 border-navy-200 bg-white">
              <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 className="text-lg font-bold text-navy-900 mb-1">All Caught Up!</h4>
              <p className="text-sm text-navy-500">There are no pending turfs requiring verification at this moment.</p>
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div>
          <h3 className="text-xl font-bold text-navy-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Recent Bookings
          </h3>
          <div className="card overflow-hidden border border-navy-100 bg-white shadow-sm">
            <ul className="divide-y divide-navy-50">
              {(analytics?.recentBookings || []).map((booking: any) => (
                <li key={booking.id} className="p-4 hover:bg-navy-50/80 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 pr-4">
                      <p className="text-sm font-bold text-navy-900 truncate" title={booking.turfName}>
                        {booking.turfName}
                      </p>
                      <p className="text-xs text-navy-500 mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(booking.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <p className="text-sm font-extrabold text-navy-900 bg-green-50 text-green-700 px-2 py-0.5 rounded-md mb-1">
                        {formatCurrency(booking.amount)}
                      </p>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        booking.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
              {(!analytics?.recentBookings || analytics.recentBookings.length === 0) && (
                <li className="p-8 text-center text-sm text-navy-500">
                  <svg className="w-12 h-12 text-navy-200 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  No recent bookings recorded.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
