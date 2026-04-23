/**
 * spendItem.routes.js — Spend item routes
 */

const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate } = require('../middleware/auth');
const {
  addSpendItem,
  updateSpendItem,
  deleteSpendItem,
} = require('../controllers/spendItem.controller');

router.use(authenticate);

// Add new spend item to expense
router.post('/', addSpendItem);

// Edit spend item
router.put('/:itemId', updateSpendItem);

// Delete spend item
router.delete('/:itemId', deleteSpendItem);

module.exports = router;
