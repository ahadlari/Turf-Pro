import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { promotionApi } from '@/api/promotion.api';
import { turfApi } from '@/api/turf.api';
import toast from 'react-hot-toast';

export const ManagePromotions = () => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discountPercentage: 10,
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    maxUses: '',
    turfId: '', // Empty means select turf
  });

  const { data: turfsResponse } = useQuery({
    queryKey: ['ownerTurfs'],
    queryFn: () => turfApi.getMyTurfs(),
  });
  const turfs = turfsResponse?.data || [];

  const { data: promosResponse, isLoading } = useQuery({
    queryKey: ['ownerPromotions'],
    queryFn: () => promotionApi.getOwnerPromotions(),
  });
  const promos = promosResponse?.data || [];

  const createMutation = useMutation({
    mutationFn: (data: any) => promotionApi.createPromotion(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ownerPromotions'] });
      toast.success('Promotion created successfully');
      setIsCreating(false);
      setForm({
        code: '',
        discountPercentage: 10,
        validFrom: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        maxUses: '',
        turfId: '',
      });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create promotion');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.turfId) return toast.error('Please select a turf');
    
    const payload = {
      ...form,
      maxUses: form.maxUses ? parseInt(form.maxUses) : undefined,
    };
    
    createMutation.mutate(payload);
  };

  if (isLoading) return <div className="p-8 text-center">Loading promotions...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-navy-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Manage Promotions
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Create discount codes to attract more bookings.
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            onClick={() => setIsCreating(!isCreating)}
            className={`btn ${isCreating ? 'btn-secondary' : 'btn-primary'}`}
          >
            {isCreating ? 'Cancel' : 'Create Promotion'}
          </button>
        </div>
      </div>

      {isCreating && (
        <div className="card p-6 mb-8 border border-primary-200 bg-primary-50">
          <h3 className="text-lg font-bold text-navy-900 mb-4">New Discount Code</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="label">Code (Uppercase, 3-15 chars)</label>
                <input 
                  type="text" 
                  required 
                  minLength={3} 
                  maxLength={15} 
                  value={form.code} 
                  onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} 
                  className="input-field uppercase font-mono" 
                  placeholder="SUMMER20"
                />
              </div>
              <div>
                <label className="label">Discount %</label>
                <input 
                  type="number" 
                  required 
                  min="1" 
                  max="100" 
                  value={form.discountPercentage} 
                  onChange={e => setForm({...form, discountPercentage: Number(e.target.value)})} 
                  className="input-field" 
                />
              </div>
              <div>
                <label className="label">Turf</label>
                <select 
                  required 
                  value={form.turfId} 
                  onChange={e => setForm({...form, turfId: e.target.value})} 
                  className="input-field"
                >
                  <option value="" disabled>Select Turf</option>
                  {turfs.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Valid From</label>
                <input type="date" required value={form.validFrom} onChange={e => setForm({...form, validFrom: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">Valid Until</label>
                <input type="date" required value={form.validUntil} onChange={e => setForm({...form, validUntil: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="label">Max Uses (Optional)</label>
                <input 
                  type="number" 
                  min="1" 
                  value={form.maxUses} 
                  onChange={e => setForm({...form, maxUses: e.target.value})} 
                  className="input-field" 
                  placeholder="Unlimited"
                />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button type="submit" disabled={createMutation.isPending} className="btn btn-primary">
                {createMutation.isPending ? 'Creating...' : 'Create Promo Code'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {promos.map(promo => {
          const isExpired = new Date(promo.validUntil) < new Date();
          const isExhausted = promo.maxUses && promo.usedCount >= promo.maxUses;
          const status = (!promo.isActive || isExpired || isExhausted) ? 'INACTIVE' : 'ACTIVE';
          
          return (
            <div key={promo.id} className={`card p-6 border-t-4 ${status === 'ACTIVE' ? 'border-primary-500' : 'border-gray-300 opacity-75'}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="bg-navy-50 px-3 py-1 rounded-md border border-navy-200">
                  <span className="font-mono font-bold text-lg text-navy-900 tracking-wider">{promo.code}</span>
                </div>
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {status}
                </span>
              </div>
              
              <div className="text-3xl font-extrabold text-primary-600 mb-4">
                {promo.discountPercentage}% <span className="text-sm font-medium text-navy-500">OFF</span>
              </div>
              
              <div className="space-y-2 text-sm text-navy-600">
                <div className="flex justify-between">
                  <span>Validity</span>
                  <span className="font-medium">{new Date(promo.validFrom).toLocaleDateString()} - {new Date(promo.validUntil).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Usage</span>
                  <span className="font-medium">{promo.usedCount} {promo.maxUses ? `/ ${promo.maxUses}` : ' (Unlimited)'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Applies to</span>
                  <span className="font-medium truncate ml-2 max-w-[150px]">
                    {turfs.find(t => t.id === promo.turfId)?.name || 'Unknown Turf'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        
        {promos.length === 0 && !isCreating && (
          <div className="col-span-full text-center py-20 bg-white rounded-card border border-dashed border-navy-300">
            <h3 className="text-sm font-medium text-navy-900">No promotions found</h3>
            <p className="mt-1 text-sm text-navy-500">Get started by creating a new discount code.</p>
            <button onClick={() => setIsCreating(true)} className="mt-4 text-primary-600 text-sm font-medium hover:underline">
              Create Promotion
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
