/**
 * SpendMember.js — Spend Member model
 * 
 * Tracks who is included in each spend item and how much they owe.
 * One row per person per spend item.
 * If paid_by in SpendItems matches user_id here, that row is
 * ignored in debt calculation (you don't owe yourself).
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SpendMember = sequelize.define('SpendMember', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  spend_item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'spend_items',
      key: 'id',
    },
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Filled only for percentage split',
  },
  custom_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Filled only for custom split',
  },
  final_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Always calculated and stored at creation time',
  },
  is_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  paid_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  marked_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id',
    },
    comment: 'Who marked this as paid',
  },
}, {
  tableName: 'spend_members',
  indexes: [
    {
      unique: true,
      fields: ['spend_item_id', 'user_id'],
      name: 'unique_spend_member',
    },
  ],
});

module.exports = SpendMember;
