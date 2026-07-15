import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

// Lazy load all pages for performance optimization (Phase 7)
const Login = lazy(() => import('@/pages/auth/Login').then(module => ({ default: module.Login })));
const Register = lazy(() => import('@/pages/auth/Register').then(module => ({ default: module.Register })));
const OwnerRegister = lazy(() => import('@/pages/auth/OwnerRegister').then(module => ({ default: module.OwnerRegister })));

const CustomerProfile = lazy(() => import('@/pages/customer/Profile').then(module => ({ default: module.CustomerProfile })));
const OwnerProfile = lazy(() => import('@/pages/owner/Profile').then(module => ({ default: module.OwnerProfile })));
const OnboardingWizard = lazy(() => import('@/pages/owner/OnboardingWizard').then(module => ({ default: module.OnboardingWizard })));
const TurfManagement = lazy(() => import('@/pages/owner/TurfManagement').then(module => ({ default: module.TurfManagement })));
const SlotManagement = lazy(() => import('@/pages/owner/SlotManagement').then(module => ({ default: module.SlotManagement })));
const UserManagement = lazy(() => import('@/pages/admin/UserManagement').then(module => ({ default: module.UserManagement })));
const OwnerApprovalQueue = lazy(() => import('@/pages/admin/OwnerApprovalQueue').then(module => ({ default: module.OwnerApprovalQueue })));

const Home = lazy(() => import('@/pages/public/Home').then(module => ({ default: module.Home })));
const TurfListing = lazy(() => import('@/pages/public/TurfListing').then(module => ({ default: module.TurfListing })));
const TurfDetails = lazy(() => import('@/pages/public/TurfDetails').then(module => ({ default: module.TurfDetails })));
const Checkout = lazy(() => import('@/pages/public/Checkout').then(module => ({ default: module.Checkout })));

const MyBookings = lazy(() => import('@/pages/customer/MyBookings').then(module => ({ default: module.MyBookings })));
const BookingSuccess = lazy(() => import('@/pages/customer/BookingSuccess').then(module => ({ default: module.BookingSuccess })));
const MyFavorites = lazy(() => import('@/pages/customer/MyFavorites').then(module => ({ default: module.MyFavorites })));
const ManageBookings = lazy(() => import('@/pages/owner/ManageBookings').then(module => ({ default: module.ManageBookings })));
const ManagePromotions = lazy(() => import('@/pages/owner/ManagePromotions').then(module => ({ default: module.ManagePromotions })));
const Wallet = lazy(() => import('@/pages/shared/Wallet').then(module => ({ default: module.Wallet })));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard').then(module => ({ default: module.AdminDashboard })));

const Placeholder = ({ name }: { name: string }) => (
  <div className="flex items-center justify-center min-h-[60vh] px-4">
    <div className="text-center animate-fade-in">
      <div className="w-16 h-16 mx-auto mb-6 bg-navy-100 rounded-2xl flex items-center justify-center border border-navy-200">
        <svg className="w-8 h-8 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-navy-900 mb-2">{name}</h1>
      <p className="text-navy-500 text-sm">This page is currently under construction. Check back soon.</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <AppLayout>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/turfs" element={<TurfListing />} />
            <Route path="/turfs/:id" element={<TurfDetails />} />
            <Route path="/checkout" element={<Checkout />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/owner/register" element={<OwnerRegister />} />

            {/* Customer Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
              <Route path="/customer/profile" element={<CustomerProfile />} />
              <Route path="/customer/bookings" element={<MyBookings />} />
              <Route path="/booking-success" element={<BookingSuccess />} />
              <Route path="/customer/wallet" element={<Wallet />} />
              <Route path="/customer/favorites" element={<MyFavorites />} />
            </Route>

            {/* Owner Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
              <Route path="/owner/dashboard" element={<OwnerProfile />} /> {/* Redirecting dash to profile for now */}
              <Route path="/owner/profile" element={<OwnerProfile />} />
              <Route path="/owner/kyc" element={<OnboardingWizard />} />
              <Route path="/owner/turfs" element={<TurfManagement />} />
              <Route path="/owner/bookings" element={<ManageBookings />} />
              <Route path="/owner/slots" element={<SlotManagement />} />
              <Route path="/owner/promotions" element={<ManagePromotions />} />
              <Route path="/owner/wallet" element={<Wallet />} />
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin', 'superadmin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/owners" element={<OwnerApprovalQueue />} />
              <Route path="/admin/turfs" element={<Placeholder name="Manage Turfs" />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Placeholder name="404 - Page Not Found" />} />
          </Routes>
        </Suspense>
      </AppLayout>
    </AuthProvider>
  );
}

export default App;
