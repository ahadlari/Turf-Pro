import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { favoriteApi } from '@/api/favorite.api';
import toast from 'react-hot-toast';

export const MyFavorites = () => {
  const queryClient = useQueryClient();

  const { data: response, isLoading } = useQuery({
    queryKey: ['myFavorites'],
    queryFn: () => favoriteApi.getMyFavorites(),
  });

  const favorites = response?.data || [];

  const removeMutation = useMutation({
    mutationFn: (turfId: string) => favoriteApi.removeFavorite(turfId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myFavorites'] });
      toast.success('Removed from favorites');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to remove from favorites');
    }
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-48 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card h-64 animate-pulse">
              <div className="h-40 w-full bg-navy-100 rounded-t-2xl" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-3/4 bg-navy-100 rounded" />
                <div className="h-4 w-1/2 bg-navy-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight">
          My Favorite Turfs
        </h2>
        <p className="mt-2 text-sm text-navy-500">
          Your curated list of preferred sports venues for quick booking.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {favorites.map((fav) => (
          <div key={fav.id} className="card overflow-hidden group hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-card-hover border border-navy-100">
            <div className="relative h-48 w-full bg-navy-900 overflow-hidden">
              {fav.turfImage ? (
                <>
                  <img 
                    src={fav.turfImage} 
                    alt={fav.turfName || 'Turf'} 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 to-transparent"></div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-navy-400 bg-navy-50">
                  <svg className="w-12 h-12 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm font-medium">No Image</span>
                </div>
              )}
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  removeMutation.mutate(fav.turfId);
                }}
                disabled={removeMutation.isPending}
                className="absolute top-3 right-3 p-2 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-red-500 hover:text-white transition-all z-10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                title="Remove from favorites"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
              </button>

              {fav.turfRating && (
                <div className="absolute bottom-3 left-3 flex items-center bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-sm font-bold shadow-sm">
                  <span className="text-accent-500 mr-1 text-base leading-none">★</span> 
                  <span className="text-navy-900">{fav.turfRating.toFixed(1)}</span>
                </div>
              )}
            </div>
            
            <Link to={`/turfs/${fav.turfId}`} className="block p-5 bg-white group-hover:bg-primary-50/30 transition-colors">
              <h3 className="text-lg font-bold text-navy-900 group-hover:text-primary-600 transition-colors mb-2 line-clamp-1">
                {fav.turfName || 'Unknown Turf'}
              </h3>
              
              {fav.turfLocation ? (
                <p className="text-sm text-navy-500 flex items-center line-clamp-1">
                  <svg className="w-4 h-4 mr-1.5 text-navy-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {fav.turfLocation.address}
                </p>
              ) : (
                <p className="text-sm text-navy-400 italic">Location not available</p>
              )}
            </Link>
          </div>
        ))}
        
        {favorites.length === 0 && (
          <div className="col-span-full text-center py-24 bg-white rounded-2xl border border-dashed border-navy-300 shadow-sm animate-slide-up">
            <div className="w-20 h-20 mx-auto bg-red-50 text-red-400 rounded-full flex items-center justify-center mb-5">
              <svg className="w-10 h-10 fill-current" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-navy-900 mb-2">No favorites yet</h3>
            <p className="text-navy-500 max-w-sm mx-auto mb-8">You haven't saved any turfs. Tap the heart icon on any turf to add it to your favorites.</p>
            <Link to="/turfs" className="btn btn-primary px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
              Discover Turfs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
