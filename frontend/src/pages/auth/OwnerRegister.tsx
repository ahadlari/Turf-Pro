import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '@/api/auth.api';
import { useAuth } from '@/contexts/AuthContext';
import { getErrorMessage } from '@/utils/helpers';
import toast from 'react-hot-toast';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '@/config/firebase';

export const OwnerRegister = () => {
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container-owner', {
        size: 'invisible',
      });
    }
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || fullName.length < 2) {
      toast.error('Please enter your full name');
      return;
    }
    if (!businessName || businessName.length < 2) {
      toast.error('Please enter your business name');
      return;
    }
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    try {
      const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;
      const appVerifier = window.recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
      setConfirmationResult(confirmation);
      setShowOtp(true);
      toast.success('OTP sent successfully!');
    } catch (error: any) {
      console.error('Firebase OTP Error:', error);
      toast.error(`Failed: ${error.message || 'Could not send OTP'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtpAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    if (!confirmationResult) return;

    setIsLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      const idToken = await result.user.getIdToken();

      const response = await authApi.registerOwner({
        idToken,
        fullName,
        businessName,
        phone: phone.startsWith('+91') ? phone : `+91${phone}`,
      });
      
      login(response.data.tokens.accessToken, response.data.user);
      
      toast.success('Business account created! Please complete your KYC.');
      
      navigate('/owner/dashboard', { replace: true });
      
    } catch (error: any) {
      console.error(error);
      toast.error(getErrorMessage(error, 'Registration failed.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-navy-50">
      {/* Left Branding Panel (Hidden on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-navy-900 overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1200"
            alt="Business turf management"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 to-navy-900/90 mix-blend-multiply" />
        </div>
        
        <div className="relative z-10 max-w-lg animate-slide-up">
          <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center shadow-glow-primary mb-8">
            <span className="text-white font-heading font-bold text-xl">T</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-6 tracking-tight">
            Grow Your Turf Business
          </h1>
          <p className="text-lg text-primary-100/80 leading-relaxed mb-8">
            Join India's leading sports facility booking platform. Reach more players, manage bookings effortlessly, and increase your revenue.
          </p>
          
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl font-bold text-white mb-1">0%</div>
              <div className="text-sm text-primary-200">Onboarding fee</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl font-bold text-white mb-1">24/7</div>
              <div className="text-sm text-primary-200">Automated bookings</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md animate-fade-in">
          
          {/* Mobile Logo (Visible only on small screens) */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-heading font-bold text-xl">T</span>
            </div>
          </div>
          
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 mb-2">
              Become a Partner
            </h2>
            <p className="text-sm text-navy-500">
              Already a partner?{' '}
              <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-500 transition-colors">
                Sign in to dashboard
              </Link>
            </p>
          </div>
          
          <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-card border border-navy-100">
            {/* Progress Indicator */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${!showOtp ? 'bg-primary-600 text-white shadow-sm' : 'bg-primary-100 text-primary-600'}`}>1</div>
              <div className={`h-1 w-12 rounded-full ${showOtp ? 'bg-primary-500' : 'bg-navy-100'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${showOtp ? 'bg-primary-600 text-white shadow-sm' : 'bg-navy-100 text-navy-400'}`}>2</div>
            </div>

            {!showOtp ? (
              <form className="space-y-5 animate-slide-up" onSubmit={handleSendOtp}>
                <div>
                  <label htmlFor="businessName" className="block text-sm font-semibold text-navy-700 mb-2">
                    Business / Turf Name
                  </label>
                  <input
                    id="businessName"
                    name="businessName"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="input-field"
                    placeholder="Royal Sports Arena"
                    aria-label="Business Name"
                  />
                </div>

                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-navy-700 mb-2">
                    Owner's Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                    placeholder="John Doe"
                    aria-label="Owner Name"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-navy-700 mb-2">
                    Phone Number
                  </label>
                  <div className="relative rounded-button shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <span className="text-navy-500 font-medium sm:text-sm">
                        +91
                      </span>
                    </div>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="input-field pl-14 py-3"
                      placeholder="9876543210"
                      aria-label="Phone number"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || phone.length !== 10 || fullName.length < 2 || businessName.length < 2}
                  className="btn btn-primary w-full py-3 text-base flex justify-center items-center group relative overflow-hidden mt-2"
                >
                  {isLoading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending OTP...
                    </span>
                  ) : (
                    <>
                      <span className="relative z-10">Continue</span>
                      <div className="absolute inset-0 h-full w-full bg-white/20 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form className="space-y-6 animate-slide-up" onSubmit={handleVerifyOtpAndRegister}>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label htmlFor="otp" className="block text-sm font-semibold text-navy-700">
                      Enter OTP
                    </label>
                    <span className="text-xs text-navy-500 font-medium bg-navy-50 px-2 py-1 rounded-full">
                      Sent to +91 {phone}
                    </span>
                  </div>
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="input-field text-center text-3xl font-mono tracking-[0.5em] py-4 bg-navy-50 focus:bg-white"
                    placeholder="------"
                    autoFocus
                    aria-label="One time password"
                  />
                </div>

                <div className="flex flex-col space-y-4 pt-2">
                  <button
                    type="submit"
                    disabled={isLoading || otp.length !== 6}
                    className="btn btn-primary w-full py-3 text-base flex justify-center items-center"
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Verifying...
                      </span>
                    ) : (
                      'Verify & Register Business'
                    )}
                  </button>
                  
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setShowOtp(false);
                        setOtp('');
                      }}
                      className="text-sm font-semibold text-navy-500 hover:text-navy-900 transition-colors"
                    >
                      Change Details
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
          
          <div id="recaptcha-container-owner"></div>
        </div>
      </div>
    </div>
  );
};
