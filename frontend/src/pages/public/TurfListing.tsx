import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { turfApi } from '@/api/turf.api';
import { TurfCard } from '@/components/turf/TurfCard';

export const TurfListing = () => {
  const [filters, setFilters] = useState({
    cityId: '',
    minPrice: '',
    maxPrice: '',
  });

  const [debouncedFilters, setDebouncedFilters] = useState(filters);

  // Simple debounce effect for search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters]);

  const { data: response, isLoading } = useQuery({
    queryKey: ['turfs', debouncedFilters],
    queryFn: () => turfApi.searchTurfs(debouncedFilters),
  });

  const turfs = response?.data || [];

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-navy-50 min-h-screen">
      {/* Search Header */}
      <div className="bg-white border-b border-navy-200 sticky top-16 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="w-full sm:w-1/3">
              <label htmlFor="cityId" className="block text-xs font-semibold text-navy-500 mb-1.5 uppercase tracking-wider">City</label>
              <select
                id="cityId"
                name="cityId"
                value={filters.cityId}
                onChange={handleFilterChange}
                className="input-field py-2.5 text-sm"
              >
                <option value="">All Cities</option>
                <option value="city_delhi_01">Delhi NCR</option>
                <option value="city_mumbai_02">Mumbai</option>
                <option value="city_blr_03">Bangalore</option>
              </select>
            </div>
            
            <div className="w-full sm:w-1/3 flex gap-2">
              <div className="w-1/2">
                <label htmlFor="minPrice" className="block text-xs font-semibold text-navy-500 mb-1.5 uppercase tracking-wider">Min Price</label>
                <input
                  type="number"
                  id="minPrice"
                  name="minPrice"
                  placeholder="₹0"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  className="input-field py-2.5 text-sm"
                />
              </div>
              <div className="w-1/2">
                <label htmlFor="maxPrice" className="block text-xs font-semibold text-navy-500 mb-1.5 uppercase tracking-wider">Max Price</label>
                <input
                  type="number"
                  id="maxPrice"
                  name="maxPrice"
                  placeholder="₹10000"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  className="input-field py-2.5 text-sm"
                />
              </div>
            </div>
            
            <div className="w-full sm:w-auto">
              <button 
                onClick={() => setDebouncedFilters(filters)}
                className="btn btn-primary w-full py-2.5 text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-navy-900">
            {isLoading ? 'Searching...' : (
              <>
                Found <span className="text-primary-600">{turfs.length}</span> Turfs
              </>
            )}
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="card h-80">
                <div className="skeleton h-48 w-full rounded-none" />
                <div className="p-4 space-y-3">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                  <div className="skeleton h-8 w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : turfs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {turfs.map(turf => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-card border border-navy-100 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 bg-navy-100 rounded-2xl flex items-center justify-center">
              <svg className="h-8 w-8 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-navy-900 mb-1">No turfs found</h3>
            <p className="text-sm text-navy-500 mb-6">Try adjusting your search filters to find what you're looking for.</p>
            <button 
              onClick={() => {
                setFilters({ cityId: '', minPrice: '', maxPrice: '' });
                setDebouncedFilters({ cityId: '', minPrice: '', maxPrice: '' });
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
