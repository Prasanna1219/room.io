/**
 * settlement.routes.js — Settlement routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { markAsPaid, bulkMarkAsPaid } = require('../controllers/settlement.controller');

router.use(authenticate);

// Mark single spend member as paid
router.put('/:id/paid', markAsPaid);

// Bulk mark as paid
router.put('/bulk-paid', bulkMarkAsPaid);

module.exports = router;
