import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = (() => {
    if (!isAuthenticated) return [];
    switch (user?.role) {
      case 'customer':
        return [
          { to: '/turfs', label: 'Browse Turfs' },
          { to: '/customer/bookings', label: 'My Bookings' },
          { to: '/customer/favorites', label: 'Favorites' },
          { to: '/customer/wallet', label: 'Wallet' },
        ];
      case 'owner':
        return [
          { to: '/owner/turfs', label: 'My Turfs' },
          { to: '/owner/bookings', label: 'Bookings' },
          { to: '/owner/slots', label: 'Slots' },
          { to: '/owner/promotions', label: 'Promotions' },
          { to: '/owner/wallet', label: 'Wallet' },
        ];
      case 'admin':
      case 'superadmin':
        return [
          { to: '/admin/dashboard', label: 'Dashboard' },
          { to: '/admin/users', label: 'Users' },
          { to: '/admin/owners', label: 'Owners' },
        ];
      default:
        return [];
    }
  })();

  // Transparent glass on Home hero, solid on all other pages or after scroll
  const isTransparent = isHome && !scrolled;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-navy-900/20 backdrop-blur-lg border-b border-white/10'
          : 'bg-white border-b border-navy-200 shadow-sm'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group" aria-label="TurfBook Pro Home">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-glow-primary transition-shadow duration-200">
              <span className="text-white font-heading font-bold text-sm">T</span>
            </div>
            <span className={`font-heading font-bold text-lg tracking-tight ${isTransparent ? 'text-white' : 'text-navy-900'}`}>
              TurfBook<span className="text-primary-500">Pro</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            {!isAuthenticated && (
              <Link
                to="/turfs"
                className={`px-3 py-2 rounded-button text-sm font-medium transition-colors duration-200 ${
                  isTransparent
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-navy-600 hover:text-navy-900 hover:bg-navy-50'
                }`}
              >
                Browse Turfs
              </Link>
            )}
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-button text-sm font-medium transition-colors duration-200 ${
                  location.pathname === link.to
                    ? isTransparent
                      ? 'text-white bg-white/15'
                      : 'text-primary-600 bg-primary-50'
                    : isTransparent
                      ? 'text-white/80 hover:text-white hover:bg-white/10'
                      : 'text-navy-600 hover:text-navy-900 hover:bg-navy-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {!isAuthenticated ? (
              <div className="hidden md:flex items-center space-x-2">
                <Link
                  to="/login"
                  className={`btn btn-ghost text-sm ${isTransparent ? 'text-white hover:bg-white/10' : ''}`}
                >
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary text-sm">
                  Sign up
                </Link>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to={user?.role === 'owner' ? '/owner/profile' : user?.role === 'customer' ? '/customer/profile' : '/admin/dashboard'}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-button transition-colors duration-200 ${
                    isTransparent ? 'hover:bg-white/10' : 'hover:bg-navy-50'
                  }`}
                  aria-label="My profile"
                >
                  <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-bold">
                    {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className={`text-sm font-medium ${isTransparent ? 'text-white' : 'text-navy-700'}`}>
                    {user?.name || 'Profile'}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className={`text-sm font-medium px-3 py-2 rounded-button transition-colors duration-200 ${
                    isTransparent
                      ? 'text-white/70 hover:text-white hover:bg-white/10'
                      : 'text-navy-500 hover:text-navy-700 hover:bg-navy-50'
                  }`}
                  aria-label="Log out"
                >
                  Logout
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 rounded-button transition-colors duration-200 ${
                isTransparent ? 'text-white hover:bg-white/10' : 'text-navy-600 hover:bg-navy-100'
              }`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-navy-200 shadow-lg animate-slide-up">
          <div className="px-4 py-4 space-y-1">
            {!isAuthenticated && (
              <Link to="/turfs" className="block px-3 py-2.5 rounded-button text-sm font-medium text-navy-700 hover:bg-navy-50">
                Browse Turfs
              </Link>
            )}
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-3 py-2.5 rounded-button text-sm font-medium transition-colors duration-200 ${
                  location.pathname === link.to
                    ? 'text-primary-600 bg-primary-50'
                    : 'text-navy-700 hover:bg-navy-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-navy-100 pt-3 mt-3 space-y-1">
              {!isAuthenticated ? (
                <>
                  <Link to="/login" className="block px-3 py-2.5 rounded-button text-sm font-medium text-navy-700 hover:bg-navy-50">
                    Log in
                  </Link>
                  <Link to="/register" className="block btn btn-primary w-full text-sm">
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={user?.role === 'owner' ? '/owner/profile' : user?.role === 'customer' ? '/customer/profile' : '/admin/dashboard'}
                    className="block px-3 py-2.5 rounded-button text-sm font-medium text-navy-700 hover:bg-navy-50"
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={logout}
                    className="block w-full text-left px-3 py-2.5 rounded-button text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
