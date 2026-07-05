const formatWalletResponse = (wallet) => {
  return {
    id: wallet.id,
    userId: wallet.userId,
    balance: wallet.balance,
    currency: wallet.currency || 'INR',
    updatedAt: wallet.updatedAt,
  };
};

const formatTransactionResponse = (txn) => {
  return {
    id: txn.id,
    walletId: txn.walletId,
    amount: txn.amount,
    type: txn.type, // 'CREDIT' | 'DEBIT'
    description: txn.description,
    referenceId: txn.referenceId, // e.g., bookingId or paymentId
    createdAt: txn.createdAt,
  };
};

const formatTransactionList = (txns) => {
  return txns.map(formatTransactionResponse);
};

module.exports = {
  formatWalletResponse,
  formatTransactionResponse,
  formatTransactionList,
};
