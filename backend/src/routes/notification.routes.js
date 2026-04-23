/**
 * notification.routes.js — Notification routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notification.controller');

router.use(authenticate);

// Get all notifications
router.get('/', getNotifications);

// Mark all notifications as read (must come before /:id to avoid conflict)
router.put('/read-all', markAllAsRead);

// Mark single notification as read
router.put('/:id/read', markAsRead);

module.exports = router;
