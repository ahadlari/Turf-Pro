import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { turfApi, Turf } from '@/api/turf.api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/utils/helpers';

export const TurfManagement = () => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  
  // Basic form state for MVP Turf Creation
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    basePricePerHour: 1000,
    address: '',
    cityId: 'city_delhi_01',
  });

  const { data: response, isLoading } = useQuery({
    queryKey: ['ownerTurfs'],
    queryFn: () => turfApi.getMyTurfs(),
  });

  const turfs = response?.data || [];

  const createMutation = useMutation({
    mutationFn: (data: Partial<Turf>) => turfApi.createTurf(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ownerTurfs'] });
      toast.success('Turf created successfully!');
      setIsCreating(false);
      // Reset form
      setFormData({ name: '', description: '', basePricePerHour: 1000, address: '', cityId: 'city_delhi_01' });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create turf');
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      name: formData.name,
      description: formData.description,
      basePricePerHour: Number(formData.basePricePerHour),
      location: {
        address: formData.address,
        cityId: formData.cityId,
        coordinates: { lat: 28.6139, lng: 77.2090 } // Hardcoded for MVP
      },
      facilities: [{ id: 'f1', name: 'Floodlights' }, { id: 'f2', name: 'Washroom' }], // Defaults for MVP
      images: [{ url: 'https://images.unsplash.com/photo-1518605368461-1ee7e53f0959?auto=format&fit=crop&q=80&w=800', isPrimary: true }],
      isActive: true,
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-64 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="card h-80 animate-pulse border border-navy-100">
              <div className="h-40 bg-navy-100 rounded-t-2xl w-full" />
              <div className="p-5 space-y-4">
                <div className="h-5 w-3/4 bg-navy-100 rounded" />
                <div className="h-4 w-1/2 bg-navy-100 rounded" />
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="h-10 w-full bg-navy-100 rounded" />
                  <div className="h-10 w-full bg-navy-100 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl md:text-3xl font-extrabold leading-7 text-navy-900 tracking-tight">
            Manage Turfs
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            Add new turfs to your portfolio and manage your existing venues.
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          {!isCreating && (
            <button
              onClick={() => setIsCreating(true)}
              className="btn btn-primary shadow-md hover:shadow-lg transition-all flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Turf
            </button>
          )}
        </div>
      </div>

      {isCreating && (
        <div className="card mb-10 overflow-hidden shadow-lg border border-primary-100 animate-slide-up">
          <div className="bg-primary-50 px-6 py-4 border-b border-primary-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-primary-900 flex items-center">
              <svg className="w-5 h-5 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Create New Turf Profile
            </h3>
            <button 
              onClick={() => setIsCreating(false)}
              className="text-primary-400 hover:text-primary-600 transition-colors p-1"
              aria-label="Close form"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <form onSubmit={handleCreateSubmit} className="p-6 md:p-8">
            <div className="grid grid-cols-1 gap-y-6 gap-x-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="block text-sm font-semibold text-navy-700 mb-2">Turf Name</label>
                <input
                  type="text"
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g. KickOff Arena 5v5"
                />
              </div>
              
              <div className="sm:col-span-2">
                <label htmlFor="description" className="block text-sm font-semibold text-navy-700 mb-2">Description</label>
                <textarea
                  id="description"
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  placeholder="Describe your turf's surface, dimensions, and vibe."
                />
              </div>
              
              <div className="sm:col-span-1">
                <label htmlFor="basePricePerHour" className="block text-sm font-semibold text-navy-700 mb-2">Base Price / Hour (₹)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-navy-500 font-medium">₹</span>
                  </div>
                  <input
                    type="number"
                    id="basePricePerHour"
                    required
                    min="100"
                    value={formData.basePricePerHour}
                    onChange={(e) => setFormData({ ...formData, basePricePerHour: Number(e.target.value) })}
                    className="input-field pl-8"
                  />
                </div>
              </div>
              
              <div className="sm:col-span-1">
                <label htmlFor="cityId" className="block text-sm font-semibold text-navy-700 mb-2">City</label>
                <select
                  id="cityId"
                  value={formData.cityId}
                  onChange={(e) => setFormData({ ...formData, cityId: e.target.value })}
                  className="input-field"
                >
                  <option value="city_delhi_01">Delhi NCR</option>
                  <option value="city_mumbai_02">Mumbai</option>
                  <option value="city_blr_03">Bangalore</option>
                </select>
              </div>
              
              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-sm font-semibold text-navy-700 mb-2">Full Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 pt-3 pointer-events-none">
                    <svg className="w-5 h-5 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    id="address"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="input-field pl-10"
                    placeholder="Complete street address"
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start">
              <svg className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-blue-800 leading-relaxed">
                By creating this turf, you agree to our platform terms. Additional details like slots, exact coordinates, and multiple photos can be configured later.
              </p>
            </div>
            
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-8">
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="btn btn-secondary w-full sm:w-auto px-6"
                disabled={createMutation.isPending}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary w-full sm:w-auto px-8 flex items-center justify-center"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </>
                ) : 'Create Turf Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Turf List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {turfs.map((turf) => (
          <div key={turf.id} className="card flex flex-col h-full overflow-hidden hover:shadow-card-hover transition-all duration-300 border border-navy-100 group">
            <div className="h-48 bg-navy-900 w-full relative overflow-hidden">
              <img 
                src={turf.images[0]?.url || 'https://images.unsplash.com/photo-1518605368461-1ee7e53f0959?auto=format&fit=crop&q=80&w=800'} 
                alt={turf.name}
                className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 to-transparent"></div>
              
              {!turf.isVerified && (
                <div className="absolute top-3 right-3 bg-yellow-400/90 backdrop-blur-md text-yellow-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Pending Verification
                </div>
              )}
              {turf.isVerified && (
                <div className="absolute top-3 right-3 bg-success/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                  <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Verified
                </div>
              )}
            </div>
            
            <div className="p-5 flex flex-col flex-grow bg-white">
              <h3 className="text-lg font-bold text-navy-900 mb-1 group-hover:text-primary-600 transition-colors">{turf.name}</h3>
              <p className="text-sm text-navy-500 mb-4 flex items-start line-clamp-2 min-h-[40px]">
                <svg className="w-4 h-4 mr-1.5 text-navy-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {turf.location.address}
              </p>
              
              <div className="bg-navy-50 rounded-xl p-3 grid grid-cols-2 gap-4 mb-5 border border-navy-100">
                <div>
                  <span className="block text-navy-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Price</span>
                  <span className="font-extrabold text-navy-900">{formatCurrency(turf.basePricePerHour)}<span className="text-xs text-navy-500 font-normal">/hr</span></span>
                </div>
                <div>
                  <span className="block text-navy-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Status</span>
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${turf.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`font-bold text-sm ${turf.isActive ? 'text-green-700' : 'text-red-600'}`}>
                      {turf.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex gap-3">
                <Link to={`/turfs/${turf.id}`} className="btn btn-secondary flex-1 text-sm justify-center bg-navy-50 border-navy-200 text-navy-700 hover:bg-navy-100 hover:text-navy-900">
                  Preview
                </Link>
                <button className="btn btn-outline flex-1 text-sm justify-center border-primary-200 text-primary-700 hover:bg-primary-50">
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}

        {turfs.length === 0 && !isCreating && (
          <div className="col-span-full text-center py-24 bg-white rounded-2xl border border-dashed border-navy-300 shadow-sm animate-fade-in">
            <div className="w-20 h-20 mx-auto bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mb-6">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No turfs listed yet</h3>
            <p className="text-navy-500 max-w-sm mx-auto mb-8">Get started by creating your first turf profile. It only takes a minute!</p>
            <button onClick={() => setIsCreating(true)} className="btn btn-primary px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center mx-auto">
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Your First Turf
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
