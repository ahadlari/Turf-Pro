import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { Booking } from '@/api/booking.api';
import { TicketModal } from '@/components/common/TicketModal';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/utils/helpers';

/**
 * BookingSuccess — Lightweight success page shown after booking completion.
 * Does NOT modify any booking workflow, payment flow, or backend logic.
 * Receives the booking object via React Router navigation state.
 */
export const BookingSuccess = () => {
  const location = useLocation();
  const { user } = useAuth();
  const booking = location.state?.booking as Booking | undefined;
  const [showTicket, setShowTicket] = React.useState(false);

  // Guard: if no booking data, redirect to bookings list
  if (!booking) {
    return <Navigate to="/customer/bookings" replace />;
  }

  const formattedDate = (() => {
    try {
      return new Date(booking.date).toLocaleDateString('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return booking.date;
    }
  })();

  return (
    <>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 animate-fade-in">
        <div className="max-w-lg w-full text-center">
          {/* Success Animation */}
          <div className="relative mx-auto mb-8 w-28 h-28">
            {/* Outer ring pulse */}
            <div className="absolute inset-0 rounded-full bg-green-100 animate-ping opacity-25" />
            {/* Inner circle */}
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-xl shadow-green-200">
              <svg className="w-14 h-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl md:text-4xl font-extrabold text-navy-900 mb-3 tracking-tight">
            Booking Confirmed!
          </h1>
          <p className="text-navy-500 text-base mb-8">
            Your slot has been successfully booked. Show your ticket at the venue.
          </p>

          {/* Booking Summary Card */}
          <div className="bg-white rounded-2xl border border-navy-100 shadow-card p-6 text-left mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900 text-lg">{booking.turfName}</h3>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Confirmed
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-navy-400 font-medium text-xs uppercase tracking-wider mb-1">Date</p>
                <p className="text-navy-800 font-semibold">{formattedDate}</p>
              </div>
              <div>
                <p className="text-navy-400 font-medium text-xs uppercase tracking-wider mb-1">Time</p>
                <p className="text-navy-800 font-semibold">{booking.startTime} – {booking.endTime}</p>
              </div>
              <div>
                <p className="text-navy-400 font-medium text-xs uppercase tracking-wider mb-1">Amount</p>
                <p className="text-navy-800 font-semibold">{formatCurrency(booking.amount)}</p>
              </div>
              <div>
                <p className="text-navy-400 font-medium text-xs uppercase tracking-wider mb-1">Booking ID</p>
                <p className="text-navy-800 font-semibold font-mono text-xs">
                  {booking.id.length > 12 ? booking.id.slice(-8).toUpperCase() : booking.id}
                </p>
              </div>
            </div>
          </div>

          {/* Primary Action: View Ticket */}
          <button
            onClick={() => setShowTicket(true)}
            className="btn btn-primary w-full py-4 text-base font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 mb-4"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
            View Ticket & Download
          </button>

          {/* Secondary Action: Go to Bookings */}
          <Link
            to="/customer/bookings"
            className="btn btn-outline w-full py-3 text-sm font-semibold rounded-xl border-navy-200 hover:bg-navy-50 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            View All Bookings
          </Link>
        </div>
      </div>

      {/* Ticket Modal */}
      <TicketModal
        booking={booking}
        customerName={user?.name}
        isOpen={showTicket}
        onClose={() => setShowTicket(false)}
      />
    </>
  );
};
