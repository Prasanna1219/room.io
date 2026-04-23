/**
 * Notification.js — Notification model
 * 
 * In-app notifications for room events like join requests,
 * spend additions, payment marks, etc.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  room_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'rooms',
      key: 'id',
    },
  },
  type: {
    type: DataTypes.ENUM(
      'join_request',
      'spend_added',
      'marked_paid',
      'member_removed',
      'category_added',
      'join_approved',
      'join_rejected'
    ),
    allowNull: false,
  },
  message: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  reference_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID of the related record',
  },
  reference_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Type: spend, user, category',
  },
}, {
  tableName: 'notifications',
});

module.exports = Notification;
