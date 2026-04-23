/**
 * category.routes.js — Category routes
 */

const express = require('express');
const router = express.Router({ mergeParams: true });
const { authenticate } = require('../middleware/auth');
const { requireRoomMember, requireAdmin, requirePermission } = require('../middleware/rbac');
const { getCategories, createCategory, deleteCategory } = require('../controllers/category.controller');

router.use(authenticate);

// Get all categories
router.get('/', requireRoomMember, getCategories);

// Create category (admin or permitted roommate)
router.post('/', requireRoomMember, requirePermission('can_create_category'), createCategory);

// Delete category (admin only)
router.delete('/:catId', requireRoomMember, requireAdmin, deleteCategory);

module.exports = router;
