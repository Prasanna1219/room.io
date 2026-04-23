/**
 * room.routes.js — Room management routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { requireRoomMember, requireAdmin } = require('../middleware/rbac');
const {
  getMyRooms,
  createRoom,
  getRoomById,
  updateRoom,
  deleteRoom,
  joinRoom,
  approveJoinRequest,
  rejectJoinRequest,
  removeMember,
  getSettlement,
  regenerateJoinCode,
} = require('../controllers/room.controller');

// All routes require authentication
router.use(authenticate);

// Room CRUD
router.get('/', getMyRooms);
router.post('/', createRoom);
router.post('/join', joinRoom);

// Room-specific routes (require room membership)
router.get('/:id', requireRoomMember, getRoomById);
router.put('/:id', requireRoomMember, requireAdmin, updateRoom);
router.delete('/:id', requireRoomMember, requireAdmin, deleteRoom);

// Member management (admin only)
router.post('/:id/approve/:userId', requireRoomMember, requireAdmin, approveJoinRequest);
router.post('/:id/reject/:userId', requireRoomMember, requireAdmin, rejectJoinRequest);
router.post('/:id/remove/:userId', requireRoomMember, requireAdmin, removeMember);
router.post('/:id/regenerate-code', requireRoomMember, requireAdmin, regenerateJoinCode);

// Settlement
router.get('/:id/settlement', requireRoomMember, getSettlement);

module.exports = router;
