/**
 * member.routes.js — Member management routes
 */

const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams to access :id from parent router
const { authenticate } = require('../middleware/auth');
const { requireRoomMember, requireAdmin } = require('../middleware/rbac');
const { getMembers, updatePermissions } = require('../controllers/member.controller');

router.use(authenticate);

// Get all members of a room
router.get('/', requireRoomMember, getMembers);

// Update member permissions (admin only)
router.put('/:userId/permissions', requireRoomMember, requireAdmin, updatePermissions);

module.exports = router;
