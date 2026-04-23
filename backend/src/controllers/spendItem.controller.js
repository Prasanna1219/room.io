/**
 * spendItem.controller.js — Spend item management controller
 * 
 * Handles adding, editing, and deleting individual spend items
 * within an expense.
 */

const { SpendItem, SpendMember, Expense, User } = require('../models');
const { calculateSpendMembers } = require('../utils/splitCalc');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * POST /api/expenses/:expId/items
 * Add a new spend item to an expense
 */
const addSpendItem = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { expId } = req.params;
    const { description, amount, paid_by, split_type, members } = req.body;

    // Validate
    if (!description || !amount || !paid_by || !members || members.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Description, amount, paid_by, and at least one member are required',
      });
    }

    // Verify expense exists
    const expense = await Expense.findByPk(expId);
    if (!expense) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    // Create spend item
    const spendItem = await SpendItem.create(
      {
        expense_id: parseInt(expId),
        description,
        amount: parseFloat(amount),
        paid_by,
        split_type: split_type || 'equal',
      },
      { transaction: t }
    );

    // Calculate and create spend members
    const memberData = calculateSpendMembers({
      amount,
      splitType: split_type || 'equal',
      members,
    });

    const spendMembers = memberData.map((m) => ({
      spend_item_id: spendItem.id,
      ...m,
    }));

    await SpendMember.bulkCreate(spendMembers, { transaction: t });

    await t.commit();

    // Fetch complete item
    const fullItem = await SpendItem.findByPk(spendItem.id, {
      include: [
        { model: User, as: 'payer', attributes: ['id', 'name'] },
        {
          model: SpendMember,
          as: 'spendMembers',
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Spend item added',
      data: { spendItem: fullItem },
    });
  } catch (error) {
    await t.rollback();
    console.error('Add Spend Item Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add spend item.',
    });
  }
};

/**
 * PUT /api/expenses/:expId/items/:itemId
 * Edit a spend item (Admin or creator)
 */
const updateSpendItem = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { itemId } = req.params;
    const { description, amount, paid_by, split_type, members } = req.body;

    const spendItem = await SpendItem.findByPk(itemId);
    if (!spendItem) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Spend item not found',
      });
    }

    // Update fields
    if (description) spendItem.description = description;
    if (amount) spendItem.amount = parseFloat(amount);
    if (paid_by) spendItem.paid_by = paid_by;
    if (split_type) spendItem.split_type = split_type;

    await spendItem.save({ transaction: t });

    // If members were updated, recalculate splits
    if (members && members.length > 0) {
      // Delete existing spend members
      await SpendMember.destroy({
        where: { spend_item_id: spendItem.id },
        transaction: t,
      });

      // Recalculate
      const memberData = calculateSpendMembers({
        amount: spendItem.amount,
        splitType: spendItem.split_type,
        members,
      });

      const spendMembers = memberData.map((m) => ({
        spend_item_id: spendItem.id,
        ...m,
      }));

      await SpendMember.bulkCreate(spendMembers, { transaction: t });
    }

    await t.commit();

    // Fetch updated item
    const fullItem = await SpendItem.findByPk(spendItem.id, {
      include: [
        { model: User, as: 'payer', attributes: ['id', 'name'] },
        {
          model: SpendMember,
          as: 'spendMembers',
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Spend item updated',
      data: { spendItem: fullItem },
    });
  } catch (error) {
    await t.rollback();
    console.error('Update Spend Item Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update spend item.',
    });
  }
};

/**
 * DELETE /api/expenses/:expId/items/:itemId
 * Delete a spend item (Admin or creator)
 */
const deleteSpendItem = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { itemId } = req.params;

    const spendItem = await SpendItem.findByPk(itemId);
    if (!spendItem) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Spend item not found',
      });
    }

    // Delete spend members first
    await SpendMember.destroy({
      where: { spend_item_id: spendItem.id },
      transaction: t,
    });

    await spendItem.destroy({ transaction: t });

    await t.commit();

    return res.status(200).json({
      success: true,
      message: 'Spend item deleted',
    });
  } catch (error) {
    await t.rollback();
    console.error('Delete Spend Item Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete spend item.',
    });
  }
};

module.exports = {
  addSpendItem,
  updateSpendItem,
  deleteSpendItem,
};
