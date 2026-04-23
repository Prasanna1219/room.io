/**
 * SpendItem.js — Spend Item model
 * 
 * Individual items inside an expense. Different people can pay
 * for different items in the same expense. paid_by is stored here
 * (not in Expenses) because different members can pay for different items.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SpendItem = sequelize.define('SpendItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  expense_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'expenses',
      key: 'id',
    },
  },
  description: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Item description is required' },
    },
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0.01], msg: 'Amount must be greater than 0' },
    },
  },
  paid_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  split_type: {
    type: DataTypes.ENUM('equal', 'custom', 'percentage'),
    allowNull: false,
    defaultValue: 'equal',
  },
}, {
  tableName: 'spend_items',
});

module.exports = SpendItem;
