import React from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { formatCurrency } from '@/utils/helpers';
import { Booking } from '@/api/booking.api';
import { paymentApi } from '@/api/payment.api';
import { promotionApi, Promotion } from '@/api/promotion.api';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

export const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state?.booking as Booking;

  const [isProcessing, setIsProcessing] = React.useState(false);
  const [promoCode, setPromoCode] = React.useState('');
  const [appliedPromo, setAppliedPromo] = React.useState<Promotion | null>(null);
  const [promoLoading, setPromoLoading] = React.useState(false);
  const { user } = useAuth();

  if (!booking) {
    return <Navigate to="/turfs" replace />;
  }

  const finalAmount = appliedPromo 
    ? booking.amount - (booking.amount * (appliedPromo.discountPercentage / 100))
    : booking.amount;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    try {
      setPromoLoading(true);
      const res = await promotionApi.validatePromotion(promoCode, booking.turfId);
      setAppliedPromo(res.data);
      toast.success(`Promo code applied! ${res.data.discountPercentage}% off.`);
    } catch (error: any) {
      toast.error(error.message || 'Invalid or expired promo code.');
      setAppliedPromo(null);
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setIsProcessing(true);
      
      // Free Booking Bypass (100% Discount)
      if (finalAmount <= 0 && appliedPromo) {
        await paymentApi.confirmFreeBooking({
          bookingId: booking.id,
          promoCode: appliedPromo.code,
        });
        toast.success('Free booking confirmed successfully!');
        navigate('/booking-success', { state: { booking: { ...booking, status: 'CONFIRMED' } } });
        return;
      }

      // 1. Create Order on backend
      const orderRes = await paymentApi.createOrder(booking.id);
      const order = orderRes.data;

      // 2. Initialize Razorpay options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'TurfBook Pro',
        description: `Booking for ${booking.turfName}`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // 3. Verify Payment on backend
            await paymentApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            
            toast.success('Payment successful! Booking confirmed.');
            navigate('/booking-success', { state: { booking: { ...booking, status: 'CONFIRMED' } } });
          } catch (error: any) {
            toast.error(error.message || 'Payment verification failed.');
          }
        },
        prefill: {
          name: user?.name || 'Customer',
          email: user?.email || 'customer@example.com',
          contact: user?.phone || '',
        },
        theme: {
          color: '#00A86B', // Matches primary-500 Emerald Green
        },
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        toast.error(`Payment Failed: ${response.error.description}`);
      });
      
      rzp.open();
    } catch (error: any) {
      toast.error(error.message || 'Failed to initialize payment gateway.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-navy-50 min-h-screen py-8 md:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-3xl w-full mx-auto">
        
        {/* Step Indicator */}
        <div className="mb-8 flex justify-center animate-fade-in">
          <div className="flex items-center space-x-2 md:space-x-4">
            <div className="flex items-center text-primary-600 font-bold text-sm">
              <span className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center mr-2">1</span>
              <span>Details</span>
            </div>
            <div className="w-12 md:w-24 h-0.5 bg-primary-200"></div>
            <div className="flex items-center text-primary-600 font-bold text-sm">
              <span className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center mr-2 shadow-sm">2</span>
              <span>Payment</span>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden border border-navy-100 shadow-modal animate-slide-up">
          {/* Header */}
          <div className="bg-primary-600 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
            <h1 className="text-2xl font-bold mb-1 relative z-10">Complete Your Booking</h1>
            <p className="text-primary-100 text-sm relative z-10">You're almost there! Review your details and pay.</p>
          </div>
          
          <div className="p-6 md:p-10 bg-white">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              
              {/* Left Column: Summary */}
              <div>
                <h3 className="text-lg font-bold text-navy-900 mb-5 flex items-center">
                  <svg className="w-5 h-5 text-primary-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Booking Summary
                </h3>
                <div className="bg-navy-50 rounded-xl p-5 border border-navy-100 space-y-4">
                  <div>
                    <dt className="text-xs font-semibold text-navy-500 uppercase tracking-wider mb-1">Turf</dt>
                    <dd className="text-sm text-navy-900 font-bold">{booking.turfName}</dd>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-navy-200/60">
                    <div>
                      <dt className="text-xs font-semibold text-navy-500 uppercase tracking-wider mb-1">Date</dt>
                      <dd className="text-sm text-navy-900 font-bold">{new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-navy-500 uppercase tracking-wider mb-1">Time</dt>
                      <dd className="text-sm text-navy-900 font-bold">{booking.startTime} - {booking.endTime}</dd>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 bg-yellow-50 p-4 rounded-xl border border-yellow-200 flex items-start">
                  <svg className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-yellow-800 font-medium leading-relaxed">
                    Your slot is held for <strong className="font-bold">10 minutes</strong>. Please complete the payment to confirm your booking.
                  </p>
                </div>
              </div>
              
              {/* Right Column: Payment & Promo */}
              <div className="flex flex-col">
                <h3 className="text-lg font-bold text-navy-900 mb-5 flex items-center">
                  <svg className="w-5 h-5 text-primary-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  Offers & Payment
                </h3>
                
                <div className="mb-6">
                  <div className="flex space-x-2">
                    <div className="relative flex-grow">
                      <input 
                        type="text" 
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        disabled={!!appliedPromo || isProcessing}
                        placeholder="Enter promo code" 
                        className={`input-field uppercase pr-10 font-medium tracking-wide ${appliedPromo ? 'bg-green-50 border-green-200 text-green-800' : ''}`}
                        aria-label="Promo code"
                      />
                      {appliedPromo && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    {!appliedPromo ? (
                      <button 
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoCode || isProcessing}
                        className="btn btn-secondary px-5 whitespace-nowrap shadow-sm"
                      >
                        {promoLoading ? '...' : 'Apply'}
                      </button>
                    ) : (
                      <button 
                        onClick={() => { setAppliedPromo(null); setPromoCode(''); }}
                        disabled={isProcessing}
                        className="btn btn-outline text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 px-4 shadow-sm"
                        aria-label="Remove promo code"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {appliedPromo && (
                    <p className="text-xs text-green-600 mt-2 font-medium animate-fade-in flex items-center">
                      <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {appliedPromo.discountPercentage}% discount applied successfully!
                    </p>
                  )}
                </div>

                <div className="mt-auto bg-navy-900 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-navy-300 font-medium text-sm">Subtotal</span>
                    <span className="text-white font-semibold">{formatCurrency(booking.amount)}</span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between items-center mb-2 text-green-400 animate-fade-in">
                      <span className="font-medium text-sm">Discount ({appliedPromo.discountPercentage}%)</span>
                      <span className="font-semibold">-{formatCurrency(booking.amount - finalAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-navy-700">
                    <span className="text-white font-bold">Total Amount</span>
                    <span className="text-2xl font-extrabold text-primary-400">{formatCurrency(finalAmount)}</span>
                  </div>
                </div>

                <button 
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="btn btn-primary w-full py-4 mt-4 text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex justify-center items-center"
                >
                  {isProcessing ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing Payment...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                      Pay Securely {formatCurrency(finalAmount)}
                    </span>
                  )}
                </button>
                <div className="mt-3 text-center">
                  <button 
                    onClick={() => navigate(-1)}
                    disabled={isProcessing}
                    className="text-sm font-semibold text-navy-500 hover:text-navy-800 transition-colors"
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
