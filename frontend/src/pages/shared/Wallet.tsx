import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { walletApi } from '@/api/wallet.api';
import { formatCurrency } from '@/utils/helpers';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

export const Wallet = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [addAmount, setAddAmount] = useState<number | ''>('');
  const [quickAmount, setQuickAmount] = useState<number | null>(null);

  const { data: walletResponse, isLoading: isLoadingWallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: () => walletApi.getMyWallet(),
  });

  const { data: txnsResponse, isLoading: isLoadingTxns } = useQuery({
    queryKey: ['walletTransactions'],
    queryFn: () => walletApi.getMyTransactions(),
  });

  const wallet = walletResponse?.data;
  const transactions = txnsResponse?.data || [];

  const addFundsMutation = useMutation({
    mutationFn: (amount: number) => walletApi.addFunds(amount),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['walletTransactions'] });
      toast.success(`Successfully added ${formatCurrency(res.data?.balance || 0)} to your wallet.`);
      setAddAmount('');
      setQuickAmount(null);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to add funds.');
    }
  });

  const handleAddFunds = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const amt = Number(addAmount);
    if (amt <= 0) return toast.error('Amount must be positive.');
    addFundsMutation.mutate(amt);
  };

  const handleQuickAmount = (amount: number) => {
    setAddAmount(amount);
    setQuickAmount(amount);
  };

  if (isLoadingWallet) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-48 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 h-48 bg-navy-100 rounded-2xl animate-pulse" />
          <div className="h-48 bg-navy-100 rounded-2xl animate-pulse" />
        </div>
        <div className="h-96 bg-navy-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const isOwner = user?.role === 'owner';

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold leading-7 text-navy-900 tracking-tight">
          My Wallet
        </h2>
        <p className="mt-2 text-sm text-navy-500">
          Manage your funds, view balance, and track transaction history seamlessly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2 card p-8 bg-gradient-to-br from-primary-900 to-navy-900 text-white flex flex-col justify-center relative overflow-hidden shadow-lg border-0">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          
          <div className="relative z-10 flex justify-between items-start mb-2">
            <div className="text-primary-200 text-sm font-bold uppercase tracking-wider flex items-center">
              <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              Available Balance
            </div>
            <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-xs font-bold text-white flex items-center shadow-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></span>
              Active
            </div>
          </div>
          
          <div className="relative z-10 text-5xl sm:text-6xl font-extrabold mb-6 tracking-tight text-white drop-shadow-md">
            {formatCurrency(wallet?.balance || 0)}
          </div>
          
          <div className="relative z-10 text-xs font-medium text-primary-200 flex items-center">
            <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Last updated: {wallet?.updatedAt ? new Date(wallet.updatedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never'}
          </div>
        </div>

        <div className="card p-6 flex flex-col border border-navy-200 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-navy-900 mb-1 flex items-center">
              {isOwner ? (
                <>
                  <svg className="w-5 h-5 mr-1.5 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                  Withdraw Funds
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-1.5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Funds
                </>
              )}
            </h3>
            <p className="text-xs text-navy-500 leading-relaxed">
              {isOwner 
                ? 'Transfer earnings directly to your registered bank account.'
                : 'Top up your wallet for seamless and instant bookings.'}
            </p>
          </div>
          
          {!isOwner ? (
            <form onSubmit={handleAddFunds} className="mt-auto flex flex-col h-full justify-end space-y-4">
              <div>
                <div className="flex gap-2 mb-3">
                  {[500, 1000, 2000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleQuickAmount(amt)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                        quickAmount === amt 
                          ? 'bg-primary-50 text-primary-700 border-primary-300 shadow-inner' 
                          : 'bg-white text-navy-600 border-navy-200 hover:bg-navy-50'
                      }`}
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="text-navy-900 font-bold">₹</span>
                  </div>
                  <input
                    type="number"
                    required
                    min="1"
                    value={addAmount}
                    onChange={(e) => {
                      setAddAmount(e.target.value ? Number(e.target.value) : '');
                      setQuickAmount(null);
                    }}
                    className="input-field pl-8 py-2.5 font-bold text-navy-900 border-navy-200 focus:border-primary-500 focus:ring-primary-500 shadow-sm"
                    placeholder="Enter amount"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={addFundsMutation.isPending || !addAmount}
                className="btn btn-primary w-full py-2.5 shadow-md flex justify-center items-center"
              >
                {addFundsMutation.isPending ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : 'Add Money to Wallet'}
              </button>
            </form>
          ) : (
            <button 
              onClick={() => toast('Withdrawals will be available in the next release!', { icon: '🏦' })}
              className="btn btn-outline w-full py-2.5 mt-auto flex justify-center items-center border-navy-300 text-navy-700 hover:bg-navy-50"
            >
              Request Withdrawal
              <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden border border-navy-100 shadow-sm bg-white">
        <div className="px-6 py-5 border-b border-navy-100 bg-white flex justify-between items-center">
          <h3 className="text-lg font-bold text-navy-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Transaction History
          </h3>
          <span className="text-xs font-bold text-navy-500 bg-navy-50 px-3 py-1 rounded-full border border-navy-100">
            {transactions.length} Records
          </span>
        </div>
        
        {isLoadingTxns ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mb-4"></div>
            <div className="text-sm font-semibold text-navy-900">Loading your transactions...</div>
          </div>
        ) : transactions.length > 0 ? (
          <ul className="divide-y divide-navy-50 max-h-[600px] overflow-y-auto custom-scrollbar">
            {transactions.map((txn) => {
              const isCredit = txn.type === 'CREDIT';
              return (
                <li key={txn.id} className="p-5 hover:bg-navy-50/80 transition-colors group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center border shadow-sm ${
                        isCredit 
                          ? 'bg-green-50 text-green-600 border-green-200 group-hover:bg-green-100 transition-colors' 
                          : 'bg-red-50 text-red-600 border-red-200 group-hover:bg-red-100 transition-colors'
                      }`}>
                        {isCredit ? (
                          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                          </svg>
                        ) : (
                          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                          </svg>
                        )}
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-bold text-navy-900 mb-0.5">{txn.description}</p>
                        <div className="flex items-center space-x-2 text-xs text-navy-500 font-medium">
                          <span className="flex items-center">
                            <svg className="w-3.5 h-3.5 mr-1 text-navy-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(txn.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                          {txn.referenceId && (
                            <>
                              <span className="text-navy-300">•</span>
                              <span className="font-mono bg-navy-100 text-navy-700 px-1.5 py-0.5 rounded flex items-center">
                                <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                </svg>
                                {txn.referenceId.slice(-8)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-extrabold ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                        {isCredit ? '+' : '-'}{formatCurrency(txn.amount)}
                      </div>
                      <div className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${isCredit ? 'text-green-500' : 'text-red-500'}`}>
                        {isCredit ? 'Credit' : 'Debit'}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="p-16 text-center bg-white">
            <div className="w-20 h-20 bg-navy-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-navy-100">
              <svg className="h-10 w-10 text-navy-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-navy-900 mb-1">No transactions found</h3>
            <p className="text-sm text-navy-500 max-w-sm mx-auto">
              Your wallet history is currently empty. Add funds or make bookings to see activity here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
