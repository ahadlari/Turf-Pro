const walletService = require('../services/wallet.service');
const { formatWalletResponse, formatTransactionList } = require('../dto/wallet.dto');
const { sendSuccess } = require('../../../shared');

const getMyWallet = async (req, res, next) => {
  try {
    const wallet = await walletService.getOrCreateWallet(req.user.id);
    return sendSuccess(res, formatWalletResponse(wallet), 'Wallet retrieved.');
  } catch (error) {
    next(error);
  }
};

const getMyTransactions = async (req, res, next) => {
  try {
    const wallet = await walletService.getOrCreateWallet(req.user.id);
    const txns = await walletService.getTransactions(wallet.id);
    return sendSuccess(res, formatTransactionList(txns), 'Transactions retrieved.');
  } catch (error) {
    next(error);
  }
};

const addFunds = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const wallet = await walletService.credit(req.user.id, amount, 'Added funds to wallet');
    return sendSuccess(res, formatWalletResponse(wallet), `Successfully added ${amount} to wallet.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyWallet,
  getMyTransactions,
  addFunds,
};
