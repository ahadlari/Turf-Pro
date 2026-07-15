import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { bookingApi, Booking } from '@/api/booking.api';
import { TicketModal } from '@/components/common/TicketModal';
import { useAuth } from '@/contexts/AuthContext';

export const MyBookings = () => {
  const { user } = useAuth();
  const { data: response, isLoading } = useQuery({
    queryKey: ['myBookings'],
    queryFn: () => bookingApi.getMyBookings(),
  });

  const bookings = response?.data || [];

  const [ticketState, setTicketState] = React.useState<{booking: Booking, mode: 'view' | 'download'} | null>(null);

  const getStatusBadgeClass = (status: string) => {
    switch (status.toUpperCase()) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800 border-green-200';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CANCELLED': 
      case 'CANCELLED BY CUSTOMER':
      case 'CANCELLED BY OWNER':
      case 'CANCELLED BY ADMIN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-navy-100 text-navy-800 border-navy-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'CONFIRMED':
        return (
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'CANCELLED':
      case 'CANCELLED BY CUSTOMER':
      case 'CANCELLED BY OWNER':
      case 'CANCELLED BY ADMIN':
        return (
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'COMPLETED':
        return (
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-48 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-6 border border-navy-100 flex gap-4 h-32 animate-pulse">
              <div className="h-full w-24 bg-navy-100 rounded-lg hidden sm:block" />
              <div className="flex-1 space-y-3">
                <div className="h-5 w-1/3 bg-navy-100 rounded" />
                <div className="h-4 w-1/4 bg-navy-100 rounded" />
                <div className="h-4 w-1/2 bg-navy-100 rounded mt-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight">
            My Bookings
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            Manage your upcoming games and view your booking history.
          </p>
        </div>

        <div className="space-y-6">
          {bookings.map((booking) => (
            <div key={booking.id} className="card bg-white border border-navy-100 hover:border-primary-200 hover:shadow-card-hover transition-all duration-300 overflow-hidden flex flex-col sm:flex-row relative">
              
              {/* Status Indicator Line */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${booking.status.toUpperCase() === 'CONFIRMED' ? 'bg-green-500' : booking.status.toUpperCase().includes('CANCELLED') ? 'bg-red-500' : 'bg-yellow-500'}`} />
              
              <div className="p-5 sm:p-6 flex-1 ml-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-navy-900 leading-none">
                        {booking.turfName}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadgeClass(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </div>
                    
                    {/* Timeline UI details */}
                    <div className="mt-4 flex flex-col space-y-3">
                      <div className="flex items-center text-sm text-navy-700 bg-navy-50 p-2.5 rounded-lg border border-navy-100 w-fit">
                        <svg className="w-4 h-4 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="font-medium mr-4">{new Date(booking.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        
                        <div className="h-4 w-px bg-navy-300 mx-2 hidden sm:block"></div>
                        
                        <svg className="w-4 h-4 ml-2 mr-2 text-primary-500 mt-1 sm:mt-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-bold text-primary-700">{booking.startTime} - {booking.endTime}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4 bg-navy-50 sm:bg-transparent p-4 sm:p-0 rounded-xl sm:rounded-none">
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-navy-500 font-semibold uppercase tracking-wider mb-1">Amount Paid</p>
                      <p className="text-xl font-extrabold text-navy-900">₹{booking.amount}</p>
                    </div>
                    <div className="text-xs font-mono text-navy-400 bg-white sm:bg-navy-50 px-2 py-1 rounded border border-navy-100">
                      ID: {booking.id.split('_').pop()}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Action Area */}
              {booking.status.toUpperCase() === 'CONFIRMED' && (
                <div className="bg-navy-50 border-t sm:border-t-0 sm:border-l border-navy-100 p-4 sm:w-56 flex flex-col items-center justify-center gap-2">
                  <button
                    onClick={() => setTicketState({ booking, mode: 'view' })}
                    className="btn btn-primary w-full text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    View Ticket
                  </button>
                  <button
                    onClick={() => setTicketState({ booking, mode: 'download' })}
                    className="btn btn-outline w-full text-sm font-semibold border-navy-200 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                  <button className="btn btn-ghost w-full text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors mt-1">
                    Cancel Booking
                  </button>
                </div>
              )}
              {booking.status.toUpperCase() === 'COMPLETED' && (
                <div className="bg-navy-50 border-t sm:border-t-0 sm:border-l border-navy-100 p-4 sm:w-56 flex flex-col items-center justify-center gap-2">
                  <button
                    onClick={() => setTicketState({ booking, mode: 'view' })}
                    className="btn btn-outline w-full text-sm font-semibold border-navy-200 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    View Ticket
                  </button>
                  <button
                    onClick={() => setTicketState({ booking, mode: 'download' })}
                    className="btn btn-outline w-full text-sm font-semibold border-navy-200 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </button>
                </div>
              )}
              {booking.status.toUpperCase() === 'PENDING' && (
                <div className="bg-navy-50 border-t sm:border-t-0 sm:border-l border-navy-100 p-4 sm:w-52 flex items-center justify-center">
                  <button className="btn btn-primary w-full text-sm font-semibold">
                    Complete Payment
                  </button>
                </div>
              )}
            </div>
          ))}

          {bookings.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-navy-300 shadow-sm animate-slide-up">
              <div className="w-20 h-20 mx-auto bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mb-5">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-2">No bookings yet</h3>
              <p className="text-navy-500 max-w-md mx-auto mb-8">You haven't booked any turfs yet. Find a turf near you and book your first game!</p>
              <Link to="/turfs" className="btn btn-primary px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
                Explore Turfs
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Modal */}
      {ticketState && (
        <TicketModal
          booking={ticketState.booking}
          customerName={user?.name}
          isOpen={!!ticketState}
          onClose={() => setTicketState(null)}
          initialMode={ticketState.mode}
        />
      )}
    </>
  );
};
