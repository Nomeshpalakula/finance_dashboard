const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleGuard');
const {
  createTransaction,
  getTransactions,
  getSummary,
  deleteTransaction
} = require('../controllers/transactionController');

// All transaction routes require authentication
router.use(authenticate);

// Viewer, Analyst, Admin - can view transactions and summary
router.get('/', getTransactions);
router.get('/summary', getSummary);

// Analyst and Admin - can create transactions
router.post('/', requireRole(['ANALYST', 'ADMIN']), createTransaction);

// Analyst and Admin - can delete (soft delete) transactions
router.delete('/:id', requireRole(['ANALYST', 'ADMIN']), deleteTransaction);

module.exports = router;