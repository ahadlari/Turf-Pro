import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/api/owner.api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export const OwnerProfile = () => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ fullName: '', businessName: '' });

  const { data: response, isLoading } = useQuery({
    queryKey: ['ownerProfile'],
    queryFn: ownerApi.getProfile,
  });

  const profile = response?.data;

  const updateMutation = useMutation({
    mutationFn: ownerApi.updateProfile,
    onSuccess: (res) => {
      queryClient.setQueryData(['ownerProfile'], res);
      setIsEditing(false);
      toast.success('Business Profile updated successfully');
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handleEditClick = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        businessName: profile.businessName || '',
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
      
      {/* KYC Alert Banner */}
      {profile?.kycStatus === 'Not Submitted' && (
        <div className="mb-8 rounded-xl bg-yellow-50 p-5 border border-yellow-200 shadow-sm animate-slide-up">
          <div className="flex">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="h-6 w-6 text-yellow-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-base font-bold text-yellow-900">Action Required: Complete KYC Verification</h3>
              <div className="mt-1 text-sm text-yellow-800 leading-relaxed">
                <p>You must complete your Business KYC verification before you can list turfs and accept customer bookings on TurfBook Pro.</p>
              </div>
              <div className="mt-4">
                <Link to="/owner/kyc" className="inline-flex items-center px-4 py-2 bg-yellow-100 text-yellow-900 text-sm font-bold rounded-lg border border-yellow-300 hover:bg-yellow-200 transition-colors shadow-sm">
                  Complete KYC Now
                  <svg className="ml-2 -mr-0.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {profile?.kycStatus === 'Submitted' && (
        <div className="mb-8 rounded-xl bg-blue-50 p-5 border border-blue-200 shadow-sm animate-slide-up">
          <div className="flex">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-base font-bold text-blue-900">KYC Under Review</h3>
              <div className="mt-1 text-sm text-blue-800 leading-relaxed">
                <p>Your business KYC details have been submitted and are currently being reviewed by our admin team. This usually takes 24-48 hours. You will be notified once approved.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight">
            Business Profile
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            Manage your partner account and business details.
          </p>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={handleEditClick}
            className="btn btn-outline border-navy-200 text-navy-700 hover:bg-navy-50 hover:text-navy-900 shadow-sm transition-all hidden sm:flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Edit Details
          </button>
        )}
      </div>

      <div className="card overflow-hidden border border-navy-100 shadow-sm bg-white">
        {/* Cover & Avatar Header */}
        <div className="relative h-32 bg-gradient-to-r from-primary-900 to-navy-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          
          <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/30 flex items-center shadow-sm">
            <span className="text-white text-xs font-bold mr-2 uppercase tracking-wide">Status:</span>
            <span className={`flex items-center text-xs font-bold ${
              profile?.approvalStatus === 'Approved' ? 'text-green-300' : 
              profile?.approvalStatus === 'Pending' ? 'text-yellow-300' : 
              'text-red-300'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-1.5 ${
                profile?.approvalStatus === 'Approved' ? 'bg-green-400' : 
                profile?.approvalStatus === 'Pending' ? 'bg-yellow-400' : 
                'bg-red-400'
              }`}></div>
              {profile?.approvalStatus}
            </span>
          </div>
        </div>
        
        <div className="px-6 sm:px-8 pb-8">
          <div className="relative flex justify-between items-end mb-6 -mt-12 sm:-mt-16">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl border-4 border-white bg-white shadow-lg overflow-hidden flex-shrink-0 relative z-10 flex items-center justify-center">
              <div className="w-full h-full bg-navy-50 text-navy-500 flex items-center justify-center text-3xl sm:text-4xl font-extrabold font-heading">
                {profile?.businessName?.charAt(0).toUpperCase() || 'B'}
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
                  <label htmlFor="businessName" className="block text-sm font-semibold text-navy-700 mb-2">
                    Business Name
                  </label>
                  <input
                    type="text"
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="input-field"
                    placeholder="e.g. Royal Sports Arena"
                    required
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-sm font-semibold text-navy-700 mb-2">
                    Owner's Full Name
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="input-field"
                    placeholder="John Doe"
                    required
                  />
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
              <h3 className="text-2xl font-bold text-navy-900">{profile?.businessName}</h3>
              <div className="mt-1 flex items-center gap-3">
                <span className="text-sm font-medium text-navy-500 bg-navy-50 px-2.5 py-0.5 rounded-md border border-navy-100 uppercase tracking-wider">
                  Partner Account
                </span>
              </div>

              <div className="mt-8 border-t border-navy-100 pt-8">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-8">
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Owner Name
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.fullName}</dd>
                  </div>
                  
                  <div className="sm:col-span-1">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      Registered Phone
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.phone}</dd>
                  </div>
                  
                  <div className="sm:col-span-2">
                    <dt className="text-sm font-semibold text-navy-500 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Business Email
                    </dt>
                    <dd className="text-base font-medium text-navy-900">{profile?.email || <span className="text-navy-400 italic">No email provided</span>}</dd>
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
