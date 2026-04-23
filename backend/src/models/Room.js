/**
 * Room.js — Room model
 * 
 * Represents a shared room. Each room has a unique join code
 * and is created by an admin user.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Room = sequelize.define('Room', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Room name is required' },
      len: { args: [2, 100], msg: 'Room name must be between 2 and 100 characters' },
    },
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'City is required' },
    },
  },
  area: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Area is required' },
    },
  },
  max_members: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: { args: [2], msg: 'Room must allow at least 2 members' },
      max: { args: [20], msg: 'Room cannot have more than 20 members' },
    },
  },
  rent_per_person: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  join_code: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
}, {
  tableName: 'rooms',
});

module.exports = Room;
