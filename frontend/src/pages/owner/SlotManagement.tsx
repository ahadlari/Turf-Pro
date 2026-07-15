import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slotApi, Slot } from '@/api/slot.api';
import { turfApi } from '@/api/turf.api';
import toast from 'react-hot-toast';
import { formatCurrency } from '@/utils/helpers';

export const SlotManagement = () => {
  const queryClient = useQueryClient();
  const [selectedTurfId, setSelectedTurfId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Generation Form State
  const [genForm, setGenForm] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    startTime: '06:00',
    endTime: '22:00',
    durationMinutes: 60,
    priceMultiplier: 1.0,
  });

  const { data: turfsResponse, isLoading: isLoadingTurfs } = useQuery({
    queryKey: ['ownerTurfs'],
    queryFn: () => turfApi.getMyTurfs(),
  });
  
  const turfs = turfsResponse?.data || [];

  // Auto-select first turf if none selected
  React.useEffect(() => {
    if (turfs.length > 0 && !selectedTurfId) {
      setSelectedTurfId(turfs[0].id);
    }
  }, [turfs, selectedTurfId]);

  const { data: slotsResponse, isLoading: isLoadingSlots } = useQuery({
    queryKey: ['ownerSlots', selectedTurfId, selectedDate],
    queryFn: () => slotApi.getSlots({ turfId: selectedTurfId, date: selectedDate }),
    enabled: !!selectedTurfId && !!selectedDate,
  });

  const slots = slotsResponse?.data || [];

  const generateMutation = useMutation({
    mutationFn: (data: any) => slotApi.generateSlots(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['ownerSlots'] });
      toast.success(`Successfully generated ${res.data?.length || 0} slots`);
      setIsGenerating(false);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to generate slots');
    }
  });

  const statusMutation = useMutation({
    mutationFn: ({ slotId, status }: { slotId: string, status: 'AVAILABLE' | 'BLOCKED' }) => 
      slotApi.updateSlotStatus(slotId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ownerSlots'] });
      toast.success('Slot status updated');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update slot status');
    }
  });

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTurfId) return toast.error('Please select a turf first');
    
    generateMutation.mutate({
      turfId: selectedTurfId,
      ...genForm,
    });
  };

  const toggleSlotStatus = (slot: Slot) => {
    const currentStatus = slot.status ? slot.status.toUpperCase() : '';
    if (currentStatus === 'BOOKED' || currentStatus === 'HELD' || currentStatus === 'HOLD') {
      return toast.error('Cannot modify booked or held slots');
    }
    const newStatus = currentStatus === 'AVAILABLE' ? 'BLOCKED' : 'AVAILABLE';
    statusMutation.mutate({ slotId: slot.id, status: newStatus });
  };

  if (isLoadingTurfs) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-navy-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Manage Slots
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Generate, view, and manage availability for your turfs.
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0 space-x-3">
          <select 
            value={selectedTurfId}
            onChange={(e) => setSelectedTurfId(e.target.value)}
            className="input-field py-2"
          >
            <option value="" disabled>Select a Turf</option>
            {turfs.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <button
            onClick={() => setIsGenerating(!isGenerating)}
            className={`btn ${isGenerating ? 'btn-secondary' : 'btn-primary'}`}
            disabled={!selectedTurfId}
          >
            {isGenerating ? 'Cancel Generation' : 'Generate Slots'}
          </button>
        </div>
      </div>

      {isGenerating && (
        <div className="card p-6 mb-8 border border-primary-200 bg-primary-50">
          <h3 className="text-lg font-bold text-navy-900 mb-4">Generate Slots in Bulk</h3>
          <form onSubmit={handleGenerateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label">Start Date</label>
                <input type="date" required value={genForm.startDate} onChange={e => setGenForm({...genForm, startDate: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">End Date</label>
                <input type="date" required value={genForm.endDate} onChange={e => setGenForm({...genForm, endDate: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">Start Time</label>
                <input type="time" required value={genForm.startTime} onChange={e => setGenForm({...genForm, startTime: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">End Time</label>
                <input type="time" required value={genForm.endTime} onChange={e => setGenForm({...genForm, endTime: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">Duration (Mins)</label>
                <select value={genForm.durationMinutes} onChange={e => setGenForm({...genForm, durationMinutes: Number(e.target.value)})} className="input-field">
                  <option value={30}>30 mins</option>
                  <option value={60}>60 mins (1 hour)</option>
                  <option value={90}>90 mins (1.5 hours)</option>
                  <option value={120}>120 mins (2 hours)</option>
                </select>
              </div>
              <div>
                <label className="label">Price Multiplier</label>
                <input type="number" step="0.1" min="0.1" value={genForm.priceMultiplier} onChange={e => setGenForm({...genForm, priceMultiplier: Number(e.target.value)})} className="input-field" title="1.0 = Base Price. 1.2 = 20% higher." />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button type="submit" disabled={generateMutation.isPending} className="btn btn-primary">
                {generateMutation.isPending ? 'Generating...' : 'Confirm Generation'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedTurfId && !isGenerating && (
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-navy-900">Daily Schedule</h3>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field py-1 w-auto"
            />
          </div>

          {isLoadingSlots ? (
            <div className="text-center py-10">Loading slots...</div>
          ) : slots.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {slots.map(slot => {
                const status = slot.status ? slot.status.toUpperCase() : '';
                let statusClasses = 'bg-white border-navy-200 text-navy-700 hover:border-primary-500';
                if (status === 'BOOKED') statusClasses = 'bg-red-50 border-red-200 text-red-700 opacity-70 cursor-not-allowed';
                if (status === 'BLOCKED') statusClasses = 'bg-gray-100 border-gray-300 text-gray-500 line-through';
                if (status === 'HELD' || status === 'HOLD') statusClasses = 'bg-yellow-50 border-yellow-200 text-yellow-700 opacity-70 cursor-not-allowed';

                return (
                  <button
                    key={slot.id}
                    onClick={() => toggleSlotStatus(slot)}
                    disabled={status === 'BOOKED' || status === 'HELD' || status === 'HOLD' || statusMutation.isPending}
                    className={`py-3 px-2 rounded-lg border flex flex-col items-center justify-center transition-all ${statusClasses}`}
                    title={status === 'AVAILABLE' ? 'Click to Block' : status === 'BLOCKED' ? 'Click to Unblock' : ''}
                  >
                    <span className="font-semibold">{slot.startTime}</span>
                    <span className="text-xs mt-1 opacity-80">{formatCurrency(slot.price)}</span>
                    <span className="text-[10px] uppercase font-bold mt-1 tracking-wider">{slot.status}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-navy-50 rounded-lg border border-dashed border-navy-200">
              <svg className="mx-auto h-12 w-12 text-navy-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-sm font-medium text-navy-900">No slots found</h3>
              <p className="text-sm text-navy-500 mt-1">There are no slots generated for this date.</p>
              <button onClick={() => setIsGenerating(true)} className="text-primary-600 text-sm font-medium mt-4 hover:underline">
                Generate Slots Now
              </button>
            </div>
          )}
        </div>
      )}

      {turfs.length === 0 && (
         <div className="text-center py-20 bg-white rounded-card border border-dashed border-navy-300">
           <p className="text-sm text-navy-500">You need to create a turf before you can manage slots.</p>
         </div>
      )}
    </div>
  );
};
