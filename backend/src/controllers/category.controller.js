/**
 * category.controller.js — Category management controller
 * 
 * Handles CRUD for expense categories within a room.
 */

const { Category, Expense } = require('../models');

/**
 * GET /api/rooms/:id/categories
 * Get all categories for a room
 */
const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { room_id: req.params.id },
      order: [['created_at', 'ASC']],
    });

    return res.status(200).json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    console.error('Get Categories Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.',
    });
  }
};

/**
 * POST /api/rooms/:id/categories
 * Create a new category (Admin or permitted Roommate)
 */
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    // Check for duplicate category name in this room
    const existing = await Category.findOne({
      where: { name, room_id: req.params.id },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists in this room',
      });
    }

    const category = await Category.create({
      name,
      room_id: req.params.id,
      created_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category },
    });
  } catch (error) {
    console.error('Create Category Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create category.',
    });
  }
};

/**
 * DELETE /api/rooms/:id/categories/:catId
 * Delete a category (Admin only)
 */
const deleteCategory = async (req, res) => {
  try {
    const { catId } = req.params;

    const category = await Category.findOne({
      where: { id: catId, room_id: req.params.id },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Check if any expenses use this category
    const expenseCount = await Expense.count({
      where: { category_id: catId },
    });

    if (expenseCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete category. ${expenseCount} expense(s) are using it.`,
      });
    }

    await category.destroy();

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('Delete Category Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete category.',
    });
  }
};

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};
