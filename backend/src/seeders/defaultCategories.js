/**
 * defaultCategories.js — Create default categories for a new room
 * 
 * When a room is created, automatically insert 4 default categories:
 * Rent, Food, Electricity, Water.
 */

const { Category } = require('../models');

const DEFAULT_CATEGORIES = ['Rent', 'Food', 'Electricity', 'Water'];

/**
 * Create default categories for a room
 * @param {number} roomId - The room ID
 * @param {number} userId - The user who created the room (admin)
 * @returns {Promise<Array>} Created category records
 */
const createDefaultCategories = async (roomId, userId) => {
  try {
    const categories = await Category.bulkCreate(
      DEFAULT_CATEGORIES.map((name) => ({
        name,
        room_id: roomId,
        created_by: userId,
      }))
    );

    console.log(`✅ Default categories created for room ${roomId}`);
    return categories;
  } catch (error) {
    console.error('❌ Failed to create default categories:', error.message);
    throw error;
  }
};

module.exports = { createDefaultCategories, DEFAULT_CATEGORIES };
