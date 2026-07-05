import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/user.api';
import toast from 'react-hot-toast';
import { formatDate } from '@/utils/helpers';

export const UserManagement = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: response, isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => userApi.getAllUsers(),
  });

  const users = response?.data || [];
  
  const filteredUsers = users.filter(user => 
    user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.phone?.includes(searchTerm) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.businessId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) => 
      userApi.updateUserStatus(userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      toast.success('User status updated');
    },
    onError: () => {
      toast.error('Failed to update user status');
    }
  });

  const handleStatusChange = (userId: string, newStatus: string) => {
    if (window.confirm(`Are you sure you want to change this user's status to ${newStatus}?`)) {
      statusMutation.mutate({ userId, status: newStatus });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="h-8 w-48 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="card h-96 animate-pulse bg-white border border-navy-100" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold leading-6 text-navy-900 tracking-tight mb-2">Customers</h1>
          <p className="text-sm text-navy-500 max-w-2xl">
            Manage all registered customers on TurfBook Pro. View contact details, monitor registration dates, and control account access.
          </p>
        </div>
        
        <div className="mt-4 sm:mt-0 relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            className="input-field pl-10 py-2.5 bg-white shadow-sm border-navy-200"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="card overflow-hidden border border-navy-200 shadow-sm bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-navy-200">
            <thead className="bg-navy-50">
              <tr>
                <th scope="col" className="py-4 pl-4 pr-3 text-left text-xs font-bold text-navy-500 uppercase tracking-wider sm:pl-6">
                  Customer
                </th>
                <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Contact Info
                </th>
                <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Joined
                </th>
                <th scope="col" className="px-3 py-4 text-left text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="relative py-4 pl-3 pr-4 sm:pr-6 text-right text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100 bg-white">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-navy-50/50 transition-colors">
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 sm:pl-6">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-lg border border-primary-200">
                        {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-navy-900">{user.fullName || 'Unknown User'}</div>
                        <div className="text-xs text-navy-400 font-mono mt-0.5 bg-navy-50 px-1.5 py-0.5 rounded border border-navy-100 w-fit">
                          ID: {user.businessId?.slice(-6) || user.id.slice(-6)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4">
                    <div className="text-sm text-navy-900 font-medium flex items-center mb-1">
                      <svg className="w-4 h-4 mr-1.5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {user.phone}
                    </div>
                    <div className="text-xs text-navy-500 flex items-center">
                      <svg className="w-4 h-4 mr-1.5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {user.email || <span className="italic text-navy-400">No email</span>}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4">
                    <div className="text-sm text-navy-900 font-medium">{formatDate(user.createdAt)}</div>
                    <div className="text-xs text-navy-400 mt-0.5">Registration</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      user.status === 'Active' 
                        ? 'bg-green-100 text-green-800 border-green-200' 
                        : 'bg-red-100 text-red-800 border-red-200'
                    }`}>
                      {user.status === 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>}
                      {user.status !== 'Active' && <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>}
                      {user.status}
                    </span>
                  </td>
                  <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                    {user.status === 'Active' ? (
                      <button 
                        onClick={() => handleStatusChange(user.id, 'Suspended')}
                        className="inline-flex items-center text-red-600 hover:text-red-900 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-red-200"
                        disabled={statusMutation.isPending}
                      >
                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                        Suspend
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleStatusChange(user.id, 'Active')}
                        className="inline-flex items-center text-green-600 hover:text-green-900 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-green-200"
                        disabled={statusMutation.isPending}
                      >
                        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-navy-50 mb-3">
                      <svg className="w-6 h-6 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-navy-900">No customers found</p>
                    <p className="text-xs text-navy-500 mt-1">Try adjusting your search query</p>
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
