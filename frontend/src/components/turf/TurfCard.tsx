import React from 'react';
import { Link } from 'react-router-dom';
import { Turf } from '@/api/turf.api';
import { formatCurrency } from '@/utils/helpers';

interface TurfCardProps {
  turf: Turf;
}

export const TurfCard = ({ turf }: TurfCardProps) => {
  const primaryImage = turf.images?.find(img => img.isPrimary)?.url || turf.images?.[0]?.url || 'https://images.unsplash.com/photo-1518605368461-1ee7e53f0959?auto=format&fit=crop&q=80&w=800';

  return (
    <Link
      to={`/turfs/${turf.id}`}
      className="card flex flex-col h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 hover:scale-[1.02] transition-all duration-300"
      aria-label={`View details for ${turf.name} — ${formatCurrency(turf.basePricePerHour)} per hour, rated ${turf.rating.toFixed(1)}`}
    >
      <div className="relative h-48 w-full overflow-hidden">
        <img 
          src={primaryImage} 
          alt={turf.name} 
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
          decoding="async"
        />
        {/* Bottom gradient for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/40 via-transparent to-transparent" />

        {turf.isVerified && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-primary-600 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center space-x-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Verified</span>
          </div>
        )}

        {/* Price tag on image */}
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-sm">
          <span className="text-base font-bold text-primary-600">{formatCurrency(turf.basePricePerHour)}</span>
          <span className="text-xs text-navy-500"> / hr</span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-base font-bold text-navy-900 line-clamp-1 group-hover:text-primary-600 transition-colors duration-200">{turf.name}</h3>
          <div className="flex items-center text-accent-500 font-semibold text-sm ml-2 flex-shrink-0">
            <svg className="w-4 h-4 mr-0.5 fill-current" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span>{turf.rating.toFixed(1)}</span>
            <span className="text-navy-400 text-xs ml-0.5">({turf.totalReviews})</span>
          </div>
        </div>
        
        <p className="text-xs text-navy-500 mb-3 line-clamp-1 flex items-center">
          <svg className="w-3.5 h-3.5 mr-1 text-navy-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {turf.location.address}
        </p>
        
        <div className="flex flex-wrap gap-1 mt-auto">
          {turf.facilities?.slice(0, 3).map(facility => (
            <span key={facility.id} className="text-xs bg-navy-50 text-navy-600 px-2 py-0.5 rounded-md border border-navy-100">
              {facility.name}
            </span>
          ))}
          {turf.facilities?.length > 3 && (
            <span className="text-xs bg-navy-50 text-navy-500 px-2 py-0.5 rounded-md border border-navy-100">
              +{turf.facilities.length - 3}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
