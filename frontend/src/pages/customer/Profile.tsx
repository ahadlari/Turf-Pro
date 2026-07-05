import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/user.api';
import toast from 'react-hot-toast';

export const CustomerProfile = () => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', cityId: '' });

  const { data: response, isLoading } = useQuery({
    queryKey: ['customerProfile'],
    queryFn: userApi.getProfile,
  });

  const profile = response?.data;

  const updateMutation = useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess: (res) => {
      queryClient.setQueryData(['customerProfile'], res);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handleEditClick = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        cityId: profile.cityId || '',
      });
      setIsEditing(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-48 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="card h-96 animate-pulse bg-white border border-navy-100">
          <div className="h-32 bg-navy-100 rounded-t-2xl w-full" />
          <div className="px-6 pb-6">
            <div className="w-24 h-24 rounded-full bg-white -mt-12 p-1 relative z-10 border-4 border-white">
              <div className="w-full h-full bg-navy-200 rounded-full" />
            </div>
            <div className="mt-6 space-y-4">
              <div className="h-6 w-1/3 bg-navy-100 rounded" />
              <div className="h-4 w-1/4 bg-navy-100 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight">
            My Profile
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            Manage your personal information and preferences.
          </p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleEditClick}
            className="btn btn-primary shadow-md hover:shadow-lg transition-all hidden sm:flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Profile
          </button>
        )}
      </div>

      <div className="card overflow-hidden border border-navy-100 shadow-sm bg-white">
        {/* Cover & Avatar Header */}
        <div className="relative h-32 bg-gradient-to-r from-navy-900 to-primary-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        </div>
        
        <div className="px-6 sm:px-8 pb-8">
          <div className="relative flex justify-between items-end mb-6 -mt-12 sm:-mt-16">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white bg-white shadow-lg overflow-hidden flex-shrink-0 relative z-10">
              <div className="w-full h-full bg-primary-100 text-primary-600 flex items-center justify-center text-3xl sm:text-4xl font-extrabold font-heading">
                {profile?.fullName?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
            
            {!isEditing && (
              <button
                type="button"
                onClick={handleEditClick}
                className="btn btn-outline border-navy-200 text-sm sm:hidden flex items-center"
              >
                <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up mt-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-sm font-semibold text-navy-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="cityId" className="block text-sm font-semibold text-navy-700 mb-2">
                    City ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="cityId"
                      value={formData.cityId}
                      onChange={(e) => setFormData({ ...formData, cityId: e.target.value })}
                      className="input-field pl-10"
                      placeholder="e.g. city_delhi_01"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-5 h-5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-navy-500">Enter your preferred city ID for better recommendations.</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-navy-100">
                <button 
                  type="button" 
                  onClick={() => setIsEditing(false)}
                  className="btn btn-secondary px-6"
                  disabled={updateMutation.isPending}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary px-8 flex items-center"
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-2">
              <h3 className="text-2xl font-bold text-navy-900">{profile?.fullName}</h3>
              <div className="mt-1 flex items-center gap-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${profile?.status === 'Active' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
                  {profile?.status}
                </span>
                <span className="text-sm font-medium text-navy-500 bg-navy-50 px-2.5 py-0.5 rounded-full border border-navy-100 uppercase tracking-wider">
                  Customer
                </span>
              </div>

              <div className="mt-8 border-t border-navy-100 pt-8">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-8">
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Phone Number
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.phone}</dd>
                  </div>
                  
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Email Address
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.email || <span className="text-navy-400 italic">Not provided</span>}</dd>
                  </div>
                  
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Preferred City
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.cityId || <span className="text-navy-400 italic">Not set</span>}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
