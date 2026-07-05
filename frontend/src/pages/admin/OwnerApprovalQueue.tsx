import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/api/owner.api';
import toast from 'react-hot-toast';
import { formatDate } from '@/utils/helpers';
import { OwnerProfile } from '@/types';

export const OwnerApprovalQueue = () => {
  const queryClient = useQueryClient();
  const [selectedOwner, setSelectedOwner] = useState<OwnerProfile | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [filter, setFilter] = useState<'All' | 'Submitted' | 'Approved' | 'Rejected' | 'Not Submitted'>('All');

  const { data: response, isLoading } = useQuery({
    queryKey: ['adminOwners'],
    queryFn: () => ownerApi.getAllOwners(),
  });

  const allOwners = response?.data || [];
  
  const owners = filter === 'All' 
    ? allOwners 
    : allOwners.filter(owner => owner.kycStatus === filter);

  const approveMutation = useMutation({
    mutationFn: (ownerId: string) => ownerApi.approveOwner(ownerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOwners'] });
      toast.success('Owner approved successfully');
      setSelectedOwner(null);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to approve owner');
    }
  });

  const rejectMutation = useMutation({
    mutationFn: ({ ownerId, reason }: { ownerId: string, reason: string }) => 
      ownerApi.rejectOwner(ownerId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOwners'] });
      toast.success('Owner KYC rejected');
      setSelectedOwner(null);
      setRejectReason('');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to reject owner');
    }
  });

  const handleApprove = (ownerId: string) => {
    if (window.confirm('Are you sure you want to approve this partner? They will immediately be able to list turfs on the platform.')) {
      approveMutation.mutate(ownerId);
    }
  };

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOwner && rejectReason) {
      if (window.confirm('Are you sure you want to reject this application? The partner will be notified with your reason.')) {
        rejectMutation.mutate({ ownerId: selectedOwner.id, reason: rejectReason });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
        <div className="h-8 w-64 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-navy-100 rounded-xl animate-pulse border border-navy-200" />
          <div className="h-96 bg-navy-100 rounded-xl animate-pulse border border-navy-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto animate-fade-in">
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold leading-6 text-navy-900 tracking-tight mb-2">Partner Approval Queue</h1>
          <p className="text-sm text-navy-500 max-w-2xl">
            Review business KYC submissions from potential partners. Approve valid applications to allow them to list turfs, or reject incomplete ones.
          </p>
        </div>
      </div>
      
      <div className="mb-6 flex overflow-x-auto pb-2 hide-scrollbar space-x-2">
        {['All', 'Submitted', 'Approved', 'Rejected', 'Not Submitted'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status as any)}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
              filter === status 
                ? 'bg-navy-900 text-white shadow-md' 
                : 'bg-white text-navy-600 border border-navy-200 hover:bg-navy-50 hover:text-navy-900'
            }`}
          >
            {status} 
            {status === 'Submitted' && (
              <span className="ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                {allOwners.filter(o => o.kycStatus === 'Submitted').length}
              </span>
            )}
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* List of Owners */}
        <div className="lg:col-span-2 card overflow-hidden border border-navy-200 shadow-sm bg-white self-start">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-navy-200">
              <thead className="bg-navy-50">
                <tr>
                  <th scope="col" className="py-4 pl-4 pr-3 text-left text-xs font-bold text-navy-500 uppercase tracking-wider sm:pl-6">
                    Business Entity
                  </th>
                  <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                    Submitted Date
                  </th>
                  <th scope="col" className="relative py-4 pl-3 pr-4 sm:pr-6 text-right text-xs font-bold text-navy-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100 bg-white">
                {owners.map((owner) => (
                  <tr 
                    key={owner.id} 
                    className={`transition-colors cursor-pointer group ${selectedOwner?.id === owner.id ? 'bg-primary-50/50' : 'hover:bg-navy-50/50'}`}
                    onClick={() => setSelectedOwner(owner)}
                  >
                    <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-navy-100 text-navy-700 flex items-center justify-center font-bold text-lg border border-navy-200">
                          {owner.businessName ? owner.businessName.charAt(0).toUpperCase() : 'B'}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-bold text-navy-900 group-hover:text-primary-600 transition-colors">{owner.businessName || 'Unnamed Business'}</div>
                          <div className="text-xs text-navy-500 mt-0.5">{owner.fullName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        owner.kycStatus === 'Submitted' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                        owner.kycStatus === 'Approved' ? 'bg-green-100 text-green-800 border-green-200' :
                        owner.kycStatus === 'Rejected' ? 'bg-red-100 text-red-800 border-red-200' :
                        'bg-gray-100 text-gray-800 border-gray-200'
                      }`}>
                        {owner.kycStatus === 'Submitted' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5 animate-pulse"></span>}
                        {owner.kycStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-navy-500 font-medium">
                      {formatDate(owner.createdAt)}
                    </td>
                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                      <button 
                        className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm transition-all border ${
                          selectedOwner?.id === owner.id 
                            ? 'bg-primary-600 text-white border-primary-600 shadow-sm' 
                            : 'bg-white text-primary-600 border-primary-200 hover:bg-primary-50'
                        }`}
                      >
                        {selectedOwner?.id === owner.id ? 'Viewing' : 'Review'}
                        <svg className={`ml-1.5 h-4 w-4 ${selectedOwner?.id === owner.id ? 'text-primary-200' : 'text-primary-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
                {owners.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-16 text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-navy-50 mb-4 text-navy-300">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <h4 className="text-base font-bold text-navy-900 mb-1">No applications found</h4>
                      <p className="text-sm text-navy-500">There are no applications matching the "{filter}" status.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail View for Selected Owner */}
        <div className="lg:col-span-1">
          {selectedOwner ? (
            <div className="card border border-navy-200 shadow-sm bg-white sticky top-8 animate-slide-up">
              <div className="bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white rounded-t-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                <h3 className="text-xl font-bold mb-1 relative z-10">{selectedOwner.businessName}</h3>
                <p className="text-navy-300 text-sm flex items-center relative z-10">
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {selectedOwner.fullName}
                </p>
                <div className="absolute top-4 right-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${
                    selectedOwner.kycStatus === 'Submitted' ? 'bg-blue-500/20 text-blue-200 border border-blue-500/30' :
                    selectedOwner.kycStatus === 'Approved' ? 'bg-green-500/20 text-green-200 border border-green-500/30' :
                    selectedOwner.kycStatus === 'Rejected' ? 'bg-red-500/20 text-red-200 border border-red-500/30' :
                    'bg-white/10 text-white/80 border border-white/20'
                  }`}>
                    {selectedOwner.kycStatus}
                  </span>
                </div>
              </div>
              
              <div className="p-6">
                <dl className="grid grid-cols-1 gap-y-5">
                  <div className="bg-navy-50 rounded-lg p-3 border border-navy-100 flex items-start">
                    <div className="mt-0.5 text-navy-400 mr-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div>
                      <dt className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-0.5">Phone Number</dt>
                      <dd className="text-sm font-semibold text-navy-900">{selectedOwner.phone}</dd>
                    </div>
                  </div>

                  <div className="bg-navy-50 rounded-lg p-3 border border-navy-100 flex items-start">
                    <div className="mt-0.5 text-navy-400 mr-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <dt className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-0.5">Email Address</dt>
                      <dd className="text-sm font-semibold text-navy-900">{selectedOwner.email || <span className="italic text-navy-400 font-normal">Not provided</span>}</dd>
                    </div>
                  </div>

                  <div className="bg-navy-50 rounded-lg p-3 border border-navy-100 flex items-start">
                    <div className="mt-0.5 text-navy-400 mr-3">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                    </div>
                    <div>
                      <dt className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-0.5">Business ID</dt>
                      <dd className="text-sm font-mono font-bold text-navy-900">{selectedOwner.businessId}</dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-6 pt-6 border-t border-navy-100">
                  <div className="flex items-start bg-blue-50 p-3 rounded-lg border border-blue-100 mb-5">
                    <svg className="w-5 h-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-xs text-blue-800 leading-relaxed">
                      In a complete implementation, PAN, GST certificates, and bank account details would be displayed here for manual verification.
                    </p>
                  </div>

                  {selectedOwner.kycStatus === 'Submitted' ? (
                    <div className="flex flex-col space-y-5">
                      <button
                        onClick={() => handleApprove(selectedOwner.id)}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        className="btn btn-primary w-full bg-green-600 hover:bg-green-700 border-transparent shadow-sm flex justify-center items-center py-3"
                      >
                        {approveMutation.isPending ? (
                          <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Approving...
                          </span>
                        ) : (
                          <span className="flex items-center text-base">
                            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Approve Partner
                          </span>
                        )}
                      </button>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                          <div className="w-full border-t border-navy-200"></div>
                        </div>
                        <div className="relative flex justify-center">
                          <span className="px-2 bg-white text-xs text-navy-400 font-bold uppercase tracking-widest">Or</span>
                        </div>
                      </div>

                      <form onSubmit={handleReject} className="space-y-3 bg-red-50/50 p-4 rounded-xl border border-red-100">
                        <div>
                          <label htmlFor="reason" className="block text-xs font-bold text-red-700 mb-1.5 uppercase tracking-wider">Rejection Reason</label>
                          <input
                            type="text"
                            id="reason"
                            required
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            className="input-field border-red-200 focus:border-red-500 focus:ring-red-500 bg-white"
                            placeholder="e.g. Invalid PAN card document uploaded"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={rejectMutation.isPending || approveMutation.isPending || !rejectReason.trim()}
                          className="btn w-full bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300 disabled:opacity-50 flex justify-center items-center py-2.5"
                        >
                          {rejectMutation.isPending ? 'Rejecting...' : (
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Reject Application
                            </span>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className={`rounded-xl p-5 text-center border ${
                      selectedOwner.kycStatus === 'Approved' ? 'bg-green-50 border-green-200' :
                      selectedOwner.kycStatus === 'Rejected' ? 'bg-red-50 border-red-200' :
                      'bg-navy-50 border-navy-200'
                    }`}>
                      <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                        selectedOwner.kycStatus === 'Approved' ? 'bg-green-100 text-green-600' :
                        selectedOwner.kycStatus === 'Rejected' ? 'bg-red-100 text-red-600' :
                        'bg-navy-100 text-navy-500'
                      }`}>
                        {selectedOwner.kycStatus === 'Approved' && (
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        {selectedOwner.kycStatus === 'Rejected' && (
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                        {(selectedOwner.kycStatus !== 'Approved' && selectedOwner.kycStatus !== 'Rejected') && (
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                      </div>
                      <h4 className={`text-base font-bold mb-1 ${
                        selectedOwner.kycStatus === 'Approved' ? 'text-green-800' :
                        selectedOwner.kycStatus === 'Rejected' ? 'text-red-800' :
                        'text-navy-800'
                      }`}>
                        {selectedOwner.kycStatus === 'Approved' ? 'Application Approved' : 
                         selectedOwner.kycStatus === 'Rejected' ? 'Application Rejected' : 
                         'No Action Available'}
                      </h4>
                      <p className={`text-sm ${
                        selectedOwner.kycStatus === 'Approved' ? 'text-green-600' :
                        selectedOwner.kycStatus === 'Rejected' ? 'text-red-600' :
                        'text-navy-500'
                      }`}>
                        {selectedOwner.kycStatus === 'Approved' ? 'This partner is currently active and can list turfs.' : 
                         selectedOwner.kycStatus === 'Rejected' ? 'This application was rejected.' : 
                         'This application has not been submitted yet.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="card h-full min-h-[400px] flex flex-col items-center justify-center p-10 text-center border border-dashed border-navy-200 bg-navy-50/50">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 border border-navy-100">
                <svg className="w-10 h-10 text-navy-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">Select an Application</h3>
              <p className="text-sm text-navy-500 max-w-xs mx-auto">
                Click on any application from the list to view its full details and take action.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
