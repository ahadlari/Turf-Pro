import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { slotApi, Slot } from '@/api/slot.api';
import { bookingApi } from '@/api/booking.api';
import { formatCurrency } from '@/utils/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

interface SlotPickerProps {
  turfId: string;
}

export const SlotPicker = ({ turfId }: SlotPickerProps) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const { data: response, isLoading } = useQuery({
    queryKey: ['slots', turfId, selectedDate],
    queryFn: () => slotApi.getSlots({ turfId, date: selectedDate }),
    enabled: !!turfId && !!selectedDate,
  });

  const slots = response?.data || [];

  // Generate an array of next 7 days for the date picker
  const next7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const bookingMutation = useMutation({
    mutationFn: (slotId: string) => bookingApi.createBooking({ slotId }),
    onSuccess: (res) => {
      toast.success('Slot held! Redirecting to checkout...');
      navigate(`/checkout`, { state: { booking: res.data } });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to hold slot. It might be taken.');
    }
  });

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast('Please login to book a slot.', { icon: '🔒' });
      navigate('/login', { state: { from: `/turfs/${turfId}` } });
      return;
    }
    if (!selectedSlot) return;

    bookingMutation.mutate(selectedSlot.id);
  };

  return (
    <div className="card p-6">
      <h3 className="text-xl font-bold text-navy-900 mb-4">Book a Slot</h3>
      
      {/* Date Selector */}
      <div className="mb-6">
        <label className="text-sm font-medium text-navy-700 block mb-2">Select Date</label>
        <div className="flex space-x-2 overflow-x-auto pb-2 custom-scrollbar">
          {next7Days.map(dateStr => {
            const dateObj = new Date(dateStr);
            const isSelected = selectedDate === dateStr;
            return (
              <button
                key={dateStr}
                onClick={() => { setSelectedDate(dateStr); setSelectedSlot(null); }}
                className={`flex flex-col items-center justify-center min-w-[70px] py-2 px-3 rounded-lg border transition-all ${
                  isSelected 
                    ? 'border-primary-500 bg-primary-50 text-primary-700' 
                    : 'border-navy-200 bg-white text-navy-600 hover:border-primary-300'
                }`}
              >
                <span className="text-xs uppercase font-semibold">
                  {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-lg font-bold">
                  {dateObj.getDate()}
                </span>
                <span className="text-xs">
                  {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots Grid */}
      <div className="mb-6">
        <label className="text-sm font-medium text-navy-700 block mb-2">Available Slots</label>
        
        {isLoading ? (
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-12 bg-navy-100 animate-pulse rounded-md"></div>
            ))}
          </div>
        ) : slots.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {slots.map(slot => {
              const isAvailable = slot.status === 'AVAILABLE';
              const isSelected = selectedSlot?.id === slot.id;
              
              return (
                <button
                  key={slot.id}
                  disabled={!isAvailable}
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-1 rounded-md border text-sm font-medium transition-all ${
                    !isAvailable 
                      ? 'bg-navy-100 border-navy-200 text-navy-400 cursor-not-allowed opacity-60' 
                      : isSelected
                        ? 'bg-primary-600 border-primary-600 text-white shadow-md'
                        : 'bg-white border-navy-200 text-navy-700 hover:border-primary-500 hover:text-primary-600'
                  }`}
                >
                  <div className="font-semibold">{slot.startTime}</div>
                  <div className={`text-xs ${isSelected ? 'text-primary-100' : 'text-navy-500'}`}>
                    {formatCurrency(slot.price)}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 bg-navy-50 rounded-lg border border-dashed border-navy-200">
            <p className="text-sm text-navy-500">No slots available for this date.</p>
          </div>
        )}
      </div>

      {/* Booking Summary */}
      {selectedSlot && (
        <div className="bg-primary-50 p-4 rounded-lg mb-6 border border-primary-100">
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-navy-600">Time</span>
            <span className="font-semibold text-navy-900">{selectedSlot.startTime} - {selectedSlot.endTime}</span>
          </div>
          <div className="flex justify-between items-center text-sm font-bold border-t border-primary-200 pt-2 mt-2">
            <span className="text-navy-900">Total Price</span>
            <span className="text-primary-600 text-lg">{formatCurrency(selectedSlot.price)}</span>
          </div>
        </div>
      )}

      <button 
        onClick={handleBookNow}
        disabled={!selectedSlot || bookingMutation.isPending}
        className="btn btn-primary w-full py-3 text-lg shadow-lg hover:shadow-xl transition-all"
      >
        {bookingMutation.isPending ? 'Holding Slot...' : selectedSlot ? 'Proceed to Book' : 'Select a Slot'}
      </button>

      <p className="text-center text-xs text-navy-400 mt-4">
        You will review details on the next page.
      </p>
    </div>
  );
};
