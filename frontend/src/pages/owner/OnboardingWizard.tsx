import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/api/owner.api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export const OnboardingWizard = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    businessPan: '',
    gstNumber: '',
    address: {
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
    },
    bankAccount: {
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
      bankName: '',
    },
    documents: [
      { type: 'PAN', url: 'https://example.com/pan.pdf' }, // Mock URL for now since storage module is pending
    ],
  });

  const kycMutation = useMutation({
    mutationFn: ownerApi.submitKyc,
    onSuccess: (res) => {
      queryClient.setQueryData(['ownerProfile'], res);
      toast.success('KYC details submitted successfully!');
      navigate('/owner/dashboard');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to submit KYC details');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    kycMutation.mutate(formData);
  };

  const handleAddressChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
  };

  const handleBankChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      bankAccount: { ...prev.bankAccount, [field]: value },
    }));
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold leading-7 text-navy-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Complete Business KYC
        </h2>
        <p className="mt-1 text-sm text-navy-500">
          Please provide your business and banking details to start receiving payments.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 divide-y divide-navy-200">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium leading-6 text-navy-900">Tax Information</h3>
          </div>
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-3">
              <label htmlFor="businessPan" className="label">Business PAN</label>
              <input
                type="text"
                id="businessPan"
                value={formData.businessPan}
                onChange={(e) => setFormData({ ...formData, businessPan: e.target.value.toUpperCase() })}
                className="input-field uppercase"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="gstNumber" className="label">GST Number (Optional)</label>
              <input
                type="text"
                id="gstNumber"
                value={formData.gstNumber}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                className="input-field uppercase"
              />
            </div>
          </div>
        </div>

        <div className="pt-8 space-y-6">
          <div>
            <h3 className="text-lg font-medium leading-6 text-navy-900">Business Address</h3>
          </div>
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <label htmlFor="line1" className="label">Address Line 1</label>
              <input
                type="text"
                id="line1"
                required
                value={formData.address.line1}
                onChange={(e) => handleAddressChange('line1', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-6">
              <label htmlFor="line2" className="label">Address Line 2 (Optional)</label>
              <input
                type="text"
                id="line2"
                value={formData.address.line2}
                onChange={(e) => handleAddressChange('line2', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="city" className="label">City</label>
              <input
                type="text"
                id="city"
                required
                value={formData.address.city}
                onChange={(e) => handleAddressChange('city', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="state" className="label">State</label>
              <input
                type="text"
                id="state"
                required
                value={formData.address.state}
                onChange={(e) => handleAddressChange('state', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pincode" className="label">PIN Code</label>
              <input
                type="text"
                id="pincode"
                required
                value={formData.address.pincode}
                onChange={(e) => handleAddressChange('pincode', e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="pt-8 space-y-6">
          <div>
            <h3 className="text-lg font-medium leading-6 text-navy-900">Bank Details for Payouts</h3>
            <p className="mt-1 text-sm text-navy-500">This account will be used to transfer your earnings.</p>
          </div>
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div className="sm:col-span-6">
              <label htmlFor="accountHolderName" className="label">Account Holder Name</label>
              <input
                type="text"
                id="accountHolderName"
                required
                value={formData.bankAccount.accountHolderName}
                onChange={(e) => handleBankChange('accountHolderName', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="accountNumber" className="label">Account Number</label>
              <input
                type="password"
                id="accountNumber"
                required
                value={formData.bankAccount.accountNumber}
                onChange={(e) => handleBankChange('accountNumber', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="bankName" className="label">Bank Name</label>
              <input
                type="text"
                id="bankName"
                required
                value={formData.bankAccount.bankName}
                onChange={(e) => handleBankChange('bankName', e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="ifscCode" className="label">IFSC Code</label>
              <input
                type="text"
                id="ifscCode"
                required
                placeholder="e.g. HDFC0001234"
                value={formData.bankAccount.ifscCode}
                onChange={(e) => handleBankChange('ifscCode', e.target.value.toUpperCase())}
                className="input-field uppercase"
              />
            </div>
          </div>
        </div>

        <div className="pt-8 flex justify-end">
          <button
            type="submit"
            disabled={kycMutation.isPending}
            className="btn btn-primary"
          >
            {kycMutation.isPending ? 'Submitting...' : 'Submit KYC Details'}
          </button>
        </div>
      </form>
    </div>
  );
};
