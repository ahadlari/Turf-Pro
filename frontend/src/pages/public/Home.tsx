import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { turfApi } from '@/api/turf.api';
import { TurfCard } from '@/components/turf/TurfCard';

export const Home = () => {
  const navigate = useNavigate();
  const [cityId, setCityId] = useState('city_delhi_01');

  // Fetch top rated turfs for featured section
  const { data: featuredResponse, isLoading } = useQuery({
    queryKey: ['featuredTurfs'],
    queryFn: () => turfApi.searchTurfs({ limit: 4 }), // Just get 4 active turfs for MVP
  });

  const featuredTurfs = featuredResponse?.data || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to listing page with query params
    navigate(`/turfs`); 
    // In a full implementation, we'd pass ?cityId=${cityId} via React Router state or URL params
  };

  return (
    <div className="bg-white min-h-screen">
      {/* ───────── Hero Section ───────── */}
      <section className="relative bg-navy-900 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=2000"
            alt=""
            className="w-full h-full object-cover opacity-25"
            loading="eager"
            decoding="async"
          />
          {/* Gradient mesh overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-navy-900/80 via-navy-900/60 to-primary-900/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-transparent to-transparent opacity-60" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 md:pt-40 md:pb-32 flex flex-col items-center text-center">
          {/* Stats Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-pill px-4 py-2 mb-8 animate-fade-in">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            <span className="text-sm text-white/90 font-medium">100+ Turfs &bull; 5,000+ Bookings &bull; 10+ Cities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-6 animate-slide-up max-w-4xl leading-[1.1]">
            Discover & Book The{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-300">Best Turfs</span>{' '}
            Near You
          </h1>
          <p className="mt-2 max-w-2xl text-lg md:text-xl text-navy-200 mb-10 animate-slide-up leading-relaxed">
            TurfBook Pro connects you with premium sports facilities. Real-time availability, instant booking, and guaranteed playtime.
          </p>
          
          {/* Search Bar */}
          <div className="w-full max-w-3xl bg-white p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2 animate-slide-up">
            <div className="flex-grow flex items-center bg-navy-50 rounded-xl px-4 py-3 border border-navy-100 transition-all duration-200 focus-within:border-primary-300 focus-within:ring-2 focus-within:ring-primary-500/20">
              <svg className="w-5 h-5 text-navy-400 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <select 
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full bg-transparent border-none focus:ring-0 text-navy-900 font-medium text-sm"
                aria-label="Select city"
              >
                <option value="city_delhi_01">Delhi NCR</option>
                <option value="city_mumbai_02">Mumbai</option>
                <option value="city_blr_03">Bangalore</option>
              </select>
            </div>
            <div className="flex-grow flex items-center bg-navy-50 rounded-xl px-4 py-3 border border-navy-100 transition-all duration-200 focus-within:border-primary-300 focus-within:ring-2 focus-within:ring-primary-500/20">
              <svg className="w-5 h-5 text-navy-400 mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Search by turf name..." 
                className="w-full bg-transparent border-none focus:ring-0 text-navy-900 placeholder-navy-400 text-sm"
                aria-label="Search by turf name"
              />
            </div>
            <button 
              onClick={handleSearch}
              className="btn btn-primary sm:w-auto w-full py-3 px-8 text-sm rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* ───────── Featured Turfs Section ───────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-navy-900">Trending Turfs</h2>
            <div className="flex items-center mt-2 space-x-2">
              <div className="w-8 h-1 bg-primary-500 rounded-full" />
              <p className="text-navy-500">Top-rated venues currently popular in your city.</p>
            </div>
          </div>
          <Link to="/turfs" className="text-primary-600 font-semibold hover:text-primary-700 hidden sm:flex items-center group">
            View all 
            <svg className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTurfs.map(turf => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
            {featuredTurfs.length === 0 && (
              <div className="col-span-full text-center py-16 bg-navy-50 rounded-2xl border-2 border-dashed border-navy-200">
                <svg className="mx-auto h-12 w-12 text-navy-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-navy-500 font-medium">No trending turfs available at the moment.</p>
              </div>
            )}
          </div>
        )}
        
        <div className="mt-8 text-center sm:hidden">
          <Link to="/turfs" className="btn btn-outline w-full">
            View all turfs
          </Link>
        </div>
      </section>

      {/* ───────── How it Works ───────── */}
      <section className="bg-navy-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-navy-900">How TurfBook Pro Works</h2>
            <div className="w-12 h-1 bg-primary-500 rounded-full mx-auto mt-3" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center relative">
            {/* Connector lines (hidden on mobile) */}
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-primary-200 via-primary-300 to-primary-200" />

            <div className="relative p-8 bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-shadow duration-300">
              <div className="w-16 h-16 mx-auto bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-5 border border-primary-100">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="inline-block bg-primary-100 text-primary-700 text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">Step 1</div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Find a Turf</h3>
              <p className="text-sm text-navy-600 leading-relaxed">Search for the best sports facilities in your city based on your preferences.</p>
            </div>
            <div className="relative p-8 bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-shadow duration-300">
              <div className="w-16 h-16 mx-auto bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-5 border border-primary-100">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="inline-block bg-primary-100 text-primary-700 text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">Step 2</div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Book a Slot</h3>
              <p className="text-sm text-navy-600 leading-relaxed">Check real-time availability and instantly book your preferred time slot.</p>
            </div>
            <div className="relative p-8 bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-shadow duration-300">
              <div className="w-16 h-16 mx-auto bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-5 border border-primary-100">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="inline-block bg-primary-100 text-primary-700 text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">Step 3</div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Play</h3>
              <p className="text-sm text-navy-600 leading-relaxed">Show up at the venue with your team and enjoy a seamless playing experience.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Owner CTA Section ───────── */}
      <section className="bg-gradient-to-r from-navy-900 to-navy-800 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Are you a turf owner?</h2>
          <p className="text-navy-300 text-lg mb-8 max-w-xl mx-auto">
            List your turf on TurfBook Pro and reach thousands of sports enthusiasts looking for premium venues.
          </p>
          <Link to="/owner/register" className="btn bg-white text-navy-900 hover:bg-navy-100 px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
            List Your Turf Today
          </Link>
        </div>
      </section>
    </div>
  );
};
