import React from 'react';

export const LoadingSpinner = ({ text = 'Loading...' }: { text?: string }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-fade-in">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 border-4 border-navy-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-primary-500 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-2 bg-primary-50 rounded-full"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>
      <h2 className="text-xl font-bold text-navy-900 mb-1">{text}</h2>
      <p className="text-sm text-navy-500">Please wait while we prepare this page</p>
    </div>
  );
};
