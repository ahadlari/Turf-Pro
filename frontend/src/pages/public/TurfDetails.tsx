import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { turfApi } from '@/api/turf.api';
import { reviewApi } from '@/api/review.api';
import { favoriteApi } from '@/api/favorite.api';
import { useAuth } from '@/contexts/AuthContext';
import { SlotPicker } from '@/components/turf/SlotPicker';
import toast from 'react-hot-toast';

export const TurfDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const queryClient = useQueryClient();

  const { data: response, isLoading, isError } = useQuery({
    queryKey: ['turf', id],
    queryFn: () => turfApi.getTurfById(id as string),
    enabled: !!id,
  });

  const { data: reviewsResponse } = useQuery({
    queryKey: ['turfReviews', id],
    queryFn: () => reviewApi.getTurfReviews(id as string),
    enabled: !!id,
  });

  const { data: favoritesResponse } = useQuery({
    queryKey: ['myFavorites'],
    queryFn: () => favoriteApi.getMyFavorites(),
    enabled: isAuthenticated && user?.role === 'customer',
  });

  const turf = response?.data;
  const reviews = reviewsResponse?.data || [];
  const isFavorited = favoritesResponse?.data?.some(f => f.turfId === id);

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (currentlyFavorited: boolean): Promise<any> => {
      if (currentlyFavorited) {
        return await favoriteApi.removeFavorite(id as string);
      } else {
        return await favoriteApi.addFavorite(id as string);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myFavorites'] });
      toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
    }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-navy-50">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
          <p className="text-navy-500 font-medium">Loading turf details...</p>
        </div>
      </div>
    );
  }

  if (isError || !turf) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-navy-50 px-4">
        <div className="w-16 h-16 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center mb-6">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-navy-900 mb-2">Turf Not Found</h2>
        <p className="text-navy-500 mb-8 max-w-md text-center">The turf you are looking for does not exist or has been removed.</p>
        <Link to="/turfs" className="btn btn-primary px-8">Browse Turfs</Link>
      </div>
    );
  }

  return (
    <div className="bg-navy-50 min-h-screen pb-12">
      {/* Hero Image Section */}
      <div className="relative h-[40vh] min-h-[320px] md:h-[50vh] w-full bg-navy-900 overflow-hidden">
        <img 
          src={turf.images.find(img => img.isPrimary)?.url || turf.images[0]?.url || 'https://images.unsplash.com/photo-1518605368461-1ee7e53f0959?auto=format&fit=crop&q=80&w=1600'} 
          alt={turf.name} 
          className="h-full w-full object-cover opacity-60"
          loading="eager"
        />
        {/* Rich gradient overlay for premium feel */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full p-6 lg:px-12 max-w-7xl mx-auto animate-slide-up">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            {turf.isVerified ? (
              <span className="bg-success text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Verified Partner
              </span>
            ) : (
              <span className="bg-yellow-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                Pending Verification
              </span>
            )}
            <span className="bg-white/20 backdrop-blur-md text-white text-sm font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center">
              <span className="text-accent-400 mr-1.5">★</span> 
              {turf.rating.toFixed(1)} 
              <span className="text-white/70 font-normal ml-1">({turf.totalReviews} Reviews)</span>
            </span>
          </div>
          
          <div className="flex justify-between items-end mb-4">
            <div>
              <h1 className="text-3xl font-extrabold text-white sm:text-4xl md:text-5xl tracking-tight mb-2">
                {turf.name}
              </h1>
              <p className="text-base md:text-lg text-navy-100 flex items-center max-w-2xl">
                <svg className="w-5 h-5 mr-2 text-primary-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {turf.location.address}
              </p>
            </div>
            
            {isAuthenticated && user?.role === 'customer' && (
              <button 
                onClick={() => toggleFavoriteMutation.mutate(!!isFavorited)}
                disabled={toggleFavoriteMutation.isPending}
                className={`flex-shrink-0 p-3.5 rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 ${
                  isFavorited 
                    ? 'bg-red-50 text-red-500 hover:bg-red-100 ring-2 ring-red-100 ring-offset-2 ring-offset-navy-900' 
                    : 'bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 hover:text-red-400'
                }`}
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                <svg className={`w-6 h-6 ${isFavorited ? 'fill-current' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isFavorited ? 1 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tabs Navigation */}
            <div className="bg-white rounded-t-card shadow-sm border-b border-navy-100 px-6 pt-2">
              <nav className="flex space-x-8" aria-label="Tabs">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`relative py-4 px-1 text-sm font-semibold transition-colors duration-200 ${
                    activeTab === 'details'
                      ? 'text-primary-600'
                      : 'text-navy-500 hover:text-navy-800'
                  }`}
                  aria-current={activeTab === 'details' ? 'page' : undefined}
                >
                  Overview
                  {activeTab === 'details' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full animate-fade-in" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`relative py-4 px-1 text-sm font-semibold transition-colors duration-200 ${
                    activeTab === 'reviews'
                      ? 'text-primary-600'
                      : 'text-navy-500 hover:text-navy-800'
                  }`}
                  aria-current={activeTab === 'reviews' ? 'page' : undefined}
                >
                  Reviews ({turf.totalReviews || 0})
                  {activeTab === 'reviews' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full animate-fade-in" />
                  )}
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="bg-transparent rounded-b-card">
              {activeTab === 'details' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Description */}
                  <div className="card p-6 md:p-8">
                    <h2 className="text-xl font-bold text-navy-900 mb-4">About this Turf</h2>
                    <p className="text-navy-600 text-sm md:text-base leading-relaxed whitespace-pre-line">
                      {turf.description}
                    </p>
                  </div>

                  {/* Turf Specs */}
                  <div className="card p-6 md:p-8">
                    <h2 className="text-xl font-bold text-navy-900 mb-6">Turf Specifications</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {turf.sportTypes && turf.sportTypes.length > 0 && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Sports</p>
                          <p className="font-medium text-navy-900">{turf.sportTypes.join(', ')}</p>
                        </div>
                      )}
                      {turf.turfType && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Surface Type</p>
                          <p className="font-medium text-navy-900">{turf.turfType}</p>
                        </div>
                      )}
                      {turf.groundSize && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Ground Size</p>
                          <p className="font-medium text-navy-900">{turf.groundSize}</p>
                        </div>
                      )}
                      {turf.numberOfPlayers && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Format</p>
                          <p className="font-medium text-navy-900">{turf.numberOfPlayers}</p>
                        </div>
                      )}
                      {turf.workingDays && turf.workingDays.length > 0 && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Working Days</p>
                          <p className="font-medium text-navy-900">{turf.workingDays.join(', ')}</p>
                        </div>
                      )}
                      {(turf.openingTime || turf.closingTime) && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Timing</p>
                          <p className="font-medium text-navy-900">{turf.openingTime || 'N/A'} - {turf.closingTime || 'N/A'}</p>
                        </div>
                      )}
                      {turf.contactNumber && (
                        <div>
                          <p className="text-sm text-navy-500 font-semibold mb-1">Contact</p>
                          <p className="font-medium text-navy-900">{turf.contactNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Facilities */}
                  <div className="card p-6 md:p-8">
                    <h2 className="text-xl font-bold text-navy-900 mb-6">Facilities Available</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {turf.facilities && turf.facilities.map((facility: any) => (
                        <div key={facility.id} className="flex items-center text-navy-700 bg-white p-4 rounded-xl border border-navy-100 shadow-sm hover:border-primary-200 hover:shadow-md transition-all duration-200">
                          <div className="w-10 h-10 bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="font-semibold text-sm">{facility.name}</span>
                        </div>
                      ))}
                      
                      {/* Render amenities boolean fields */}
                      {turf.amenities && Object.entries(turf.amenities).map(([key, value]) => {
                        if (value) {
                          const formattedName = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                          return (
                            <div key={key} className="flex items-center text-navy-700 bg-white p-4 rounded-xl border border-navy-100 shadow-sm hover:border-primary-200 hover:shadow-md transition-all duration-200">
                              <div className="w-10 h-10 bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <span className="font-semibold text-sm">{formattedName}</span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>

                  {/* Rules */}
                  {turf.rules && turf.rules.length > 0 && (
                    <div className="card p-6 md:p-8">
                      <h2 className="text-xl font-bold text-navy-900 mb-4">Rules & Guidelines</h2>
                      <div className="bg-orange-50 border border-orange-100 rounded-xl p-5">
                        <ul className="space-y-3">
                          {turf.rules.map((rule, idx) => (
                            <li key={idx} className="flex items-start text-navy-700">
                              <svg className="w-5 h-5 text-accent-500 mr-2 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className="text-sm font-medium">{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="card p-6 md:p-8">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-bold text-navy-900">Customer Reviews</h3>
                      <div className="bg-primary-50 px-4 py-2 rounded-lg text-primary-700 font-bold flex items-center">
                        <span className="text-xl mr-1">{turf.rating.toFixed(1)}</span>
                        <span className="text-accent-500 text-lg">★</span>
                      </div>
                    </div>

                    {reviews.length > 0 ? (
                      <div className="space-y-6 divide-y divide-navy-100">
                        {reviews.map((review: any, index: number) => (
                          <div key={review.id} className={`${index > 0 ? 'pt-6' : ''}`}>
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-navy-100 rounded-full flex items-center justify-center text-navy-500 font-bold mr-3">
                                  {review.customerName.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-bold text-navy-900 text-sm">{review.customerName}</div>
                                  <div className="text-xs text-navy-400 font-medium">
                                    {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center bg-white border border-navy-200 px-2.5 py-1 rounded-full shadow-sm">
                                <span className="text-accent-500 text-sm mr-1">★</span>
                                <span className="text-sm font-bold text-navy-900">{review.rating.toFixed(1)}</span>
                              </div>
                            </div>
                            {review.comment && (
                              <p className="text-navy-600 text-sm leading-relaxed pl-13">
                                "{review.comment}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-navy-50 rounded-xl border border-dashed border-navy-200">
                        <svg className="w-12 h-12 text-navy-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <p className="text-navy-700 font-medium mb-1">No reviews yet</p>
                        <p className="text-sm text-navy-500">Be the first to review this turf after playing.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar / Booking Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <SlotPicker turfId={turf.id} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
