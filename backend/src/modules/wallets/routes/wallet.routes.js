const express = require('express');
const router = express.Router();

const walletController = require('../controllers/wallet.controller');
const { addFundsSchema } = require('../validators/wallet.validator');
const { validateBody, authenticate } = require('../../../middleware');

// Note: Wallets apply to both Customers and Owners.
// So we just require authentication, not a specific role.

router.get(
  '/me',
  authenticate,
  walletController.getMyWallet
);

router.get(
  '/me/transactions',
  authenticate,
  walletController.getMyTransactions
);

router.post(
  '/me/add-funds',
  authenticate,
  validateBody(addFundsSchema),
  walletController.addFunds
);

module.exports = router;
