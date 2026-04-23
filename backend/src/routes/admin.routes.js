/**
 * admin.routes.js — Super Admin routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireSuperAdmin } = require('../middleware/rbac');
const { getStyles, updateStyles } = require('../controllers/admin.controller');

router.use(authenticate);
router.use(requireSuperAdmin);

// Get global style config
router.get('/styles', getStyles);

// Update global style config
router.put('/styles', updateStyles);

module.exports = router;
