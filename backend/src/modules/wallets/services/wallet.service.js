const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { BusinessRuleError, COLLECTIONS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('WalletService');
const walletRepository = new FirestoreRepository(COLLECTIONS.WALLETS);
const txnRepository = new FirestoreRepository(COLLECTIONS.WALLET_TRANSACTIONS);

class WalletService {
  async getOrCreateWallet(userId) {
    const wallets = await walletRepository.findMany([['userId', '==', userId]]);
    if (wallets.length > 0) return wallets[0];

    // Lazy creation if not exists
    const walletRef = getFirestore().collection(COLLECTIONS.WALLETS).doc();
    const walletData = {
      id: walletRef.id,
      userId,
      balance: 0,
      currency: 'INR',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await walletRef.set(walletData);
    logger.info(`Created new wallet for user ${userId}`);
    return walletData;
  }

  async getTransactions(walletId) {
    const txns = await txnRepository.findMany([['walletId', '==', walletId]]);
    return txns.sort((a, b) => b.createdAt - a.createdAt);
  }

  // Used for adding funds or promotional credits
  async credit(userId, amount, description, referenceId = null) {
    if (amount <= 0) throw new BusinessRuleError('Credit amount must be positive');

    return await getFirestore().runTransaction(async (transaction) => {
      const wallet = await this.getOrCreateWallet(userId);
      const walletRef = getFirestore().collection(COLLECTIONS.WALLETS).doc(wallet.id);
      
      const newBalance = wallet.balance + amount;

      transaction.update(walletRef, {
        balance: newBalance,
        updatedAt: new Date(),
      });

      const txnRef = getFirestore().collection(COLLECTIONS.WALLET_TRANSACTIONS).doc();
      const txnData = {
        id: txnRef.id,
        walletId: wallet.id,
        amount,
        type: 'CREDIT',
        description,
        referenceId,
        createdAt: new Date(),
      };

      transaction.set(txnRef, txnData);
      
      logger.info(`Credited ${amount} to wallet ${wallet.id}. New Balance: ${newBalance}`);
      return { ...wallet, balance: newBalance };
    });
  }

  // Used for paying for bookings via wallet
  async debit(userId, amount, description, referenceId = null) {
    if (amount <= 0) throw new BusinessRuleError('Debit amount must be positive');

    return await getFirestore().runTransaction(async (transaction) => {
      const wallet = await this.getOrCreateWallet(userId);
      const walletRef = getFirestore().collection(COLLECTIONS.WALLETS).doc(wallet.id);
      
      if (wallet.balance < amount) {
        throw new BusinessRuleError('Insufficient wallet balance');
      }

      const newBalance = wallet.balance - amount;

      transaction.update(walletRef, {
        balance: newBalance,
        updatedAt: new Date(),
      });

      const txnRef = getFirestore().collection(COLLECTIONS.WALLET_TRANSACTIONS).doc();
      const txnData = {
        id: txnRef.id,
        walletId: wallet.id,
        amount,
        type: 'DEBIT',
        description,
        referenceId,
        createdAt: new Date(),
      };

      transaction.set(txnRef, txnData);
      
      logger.info(`Debited ${amount} from wallet ${wallet.id}. New Balance: ${newBalance}`);
      return { ...wallet, balance: newBalance };
    });
  }
}

module.exports = new WalletService();
