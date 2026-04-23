/**
 * UserRoom.js — User-Room junction table
 * 
 * Stores the relationship between users and rooms.
 * Role and permissions are per-room, not per-user.
 * A user can be Admin in one room and Roommate in another.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UserRoom = sequelize.define('UserRoom', {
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
  role: {
    type: DataTypes.ENUM('admin', 'roommate'),
    allowNull: false,
    defaultValue: 'roommate',
  },
  can_add_spends: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  can_create_category: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  can_view_all_spends: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'removed'),
    defaultValue: 'pending',
  },
  joined_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'user_rooms',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'room_id'],
      name: 'unique_user_room',
    },
  ],
});

module.exports = UserRoom;
