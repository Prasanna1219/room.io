/**
 * expense.routes.js — Expense routes
 */

const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate } = require('../middleware/auth');
const { requireRoomMember, requirePermission } = require('../middleware/rbac');
const {
  getExpenses,
  createExpense,
  getExpenseById,
  deleteExpense,
} = require('../controllers/expense.controller');

router.use(authenticate);

// Get all expenses with filters
router.get('/', requireRoomMember, getExpenses);

// Create expense (admin or permitted roommate)
router.post('/', requireRoomMember, requirePermission('can_add_spends'), createExpense);

// Get single expense detail
router.get('/:expId', requireRoomMember, getExpenseById);

// Delete expense (admin or creator)
router.delete('/:expId', requireRoomMember, deleteExpense);

module.exports = router;
