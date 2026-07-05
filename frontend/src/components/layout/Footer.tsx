import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-navy-900 text-navy-300" role="contentinfo">
      {/* Gradient Top Border */}
      <div className="h-1 bg-gradient-to-r from-primary-500 via-primary-400 to-accent-500" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Column */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-heading font-bold text-sm">T</span>
              </div>
              <span className="font-heading font-bold text-lg text-white tracking-tight">
                TurfBook<span className="text-primary-400">Pro</span>
              </span>
            </div>
            <p className="text-sm text-navy-400 leading-relaxed max-w-xs">
              Discover, book, and play at the best sports turfs near you. Real-time availability, instant booking, guaranteed playtime.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/turfs" className="text-sm text-navy-400 hover:text-primary-400 transition-colors duration-200">
                  Browse Turfs
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-sm text-navy-400 hover:text-primary-400 transition-colors duration-200">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-sm text-navy-400 hover:text-primary-400 transition-colors duration-200">
                  Sign Up
                </Link>
              </li>
              <li>
                <Link to="/owner/register" className="text-sm text-navy-400 hover:text-primary-400 transition-colors duration-200">
                  List Your Turf
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-2.5 text-sm text-navy-400">
              <li className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-navy-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>support@turfbookpro.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <svg className="w-4 h-4 text-navy-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>+91 1800-TURF-PRO</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-navy-800 text-center">
          <p className="text-xs text-navy-500">
            &copy; {currentYear} TurfBook Pro. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
