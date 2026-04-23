/**
 * models/index.js — Model loader and association setup
 * 
 * Imports all models and defines their relationships.
 * This file is the single source of truth for all associations.
 */

const { sequelize } = require('../config/database');
const User = require('./User');
const Room = require('./Room');
const UserRoom = require('./UserRoom');
const Category = require('./Category');
const Expense = require('./Expense');
const SpendItem = require('./SpendItem');
const SpendMember = require('./SpendMember');
const Notification = require('./Notification');

// ─── User <-> Room (Many-to-Many through UserRoom) ─────────────────
User.belongsToMany(Room, {
  through: UserRoom,
  foreignKey: 'user_id',
  otherKey: 'room_id',
  as: 'rooms',
});
Room.belongsToMany(User, {
  through: UserRoom,
  foreignKey: 'room_id',
  otherKey: 'user_id',
  as: 'members',
});

// Direct associations on junction table for easier querying
UserRoom.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
UserRoom.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });
User.hasMany(UserRoom, { foreignKey: 'user_id', as: 'userRooms' });
Room.hasMany(UserRoom, { foreignKey: 'room_id', as: 'userRooms' });

// ─── Room creator ───────────────────────────────────────────────────
Room.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
User.hasMany(Room, { foreignKey: 'created_by', as: 'createdRooms' });

// ─── Category <-> Room ──────────────────────────────────────────────
Category.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });
Room.hasMany(Category, { foreignKey: 'room_id', as: 'categories' });
Category.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// ─── Expense <-> Room, Category, User ───────────────────────────────
Expense.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });
Room.hasMany(Expense, { foreignKey: 'room_id', as: 'expenses' });
Expense.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Expense, { foreignKey: 'category_id', as: 'expenses' });
Expense.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
User.hasMany(Expense, { foreignKey: 'created_by', as: 'createdExpenses' });

// ─── SpendItem <-> Expense, User (paid_by) ──────────────────────────
SpendItem.belongsTo(Expense, { foreignKey: 'expense_id', as: 'expense' });
Expense.hasMany(SpendItem, { foreignKey: 'expense_id', as: 'spendItems' });
SpendItem.belongsTo(User, { foreignKey: 'paid_by', as: 'payer' });
User.hasMany(SpendItem, { foreignKey: 'paid_by', as: 'paidItems' });

// ─── SpendMember <-> SpendItem, User ────────────────────────────────
SpendMember.belongsTo(SpendItem, { foreignKey: 'spend_item_id', as: 'spendItem' });
SpendItem.hasMany(SpendMember, { foreignKey: 'spend_item_id', as: 'spendMembers' });
SpendMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(SpendMember, { foreignKey: 'user_id', as: 'spendMemberships' });

// ─── SpendMember marked_by relationship ─────────────────────────────
SpendMember.belongsTo(User, { foreignKey: 'marked_by', as: 'markedByUser' });

// ─── Notification <-> User, Room ────────────────────────────────────
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });
Room.hasMany(Notification, { foreignKey: 'room_id', as: 'notifications' });

module.exports = {
  sequelize,
  User,
  Room,
  UserRoom,
  Category,
  Expense,
  SpendItem,
  SpendMember,
  Notification,
};
