/**
 * expense.controller.js — Expense management controller
 * 
 * Handles creating, listing, and deleting expenses with
 * their associated spend items and member splits.
 */

const { Expense, SpendItem, SpendMember, Category, User, UserRoom, Notification } = require('../models');
const { calculateSpendMembers } = require('../utils/splitCalc');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * GET /api/rooms/:id/expenses
 * Get all expenses with filters
 * Filters: my_spends, i_paid, i_owe, date_from, date_to, member_id, category_id
 */
const getExpenses = async (req, res) => {
  try {
    const roomId = req.params.id;
    const { filter, date_from, date_to, member_id, category_id } = req.query;

    // Base query
    const where = { room_id: roomId };

    // Date filters
    if (date_from || date_to) {
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    // Category filter
    if (category_id) {
      where.category_id = category_id;
    }

    // Build includes based on filter type
    let includeConfig = [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'name'],
      },
      {
        model: SpendItem,
        as: 'spendItems',
        include: [
          {
            model: User,
            as: 'payer',
            attributes: ['id', 'name'],
          },
          {
            model: SpendMember,
            as: 'spendMembers',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'name'],
              },
            ],
          },
        ],
      },
    ];

    let expenses = await Expense.findAll({
      where,
      include: includeConfig,
      order: [['date', 'DESC'], ['created_at', 'DESC']],
    });

    // Apply post-query filters
    if (filter === 'my_spends') {
      // Expenses where user is involved (either paid or included in split)
      expenses = expenses.filter((exp) =>
        exp.spendItems.some(
          (item) =>
            item.paid_by === req.user.id ||
            item.spendMembers.some((sm) => sm.user_id === req.user.id)
        )
      );
    } else if (filter === 'i_paid') {
      // Expenses where user paid for at least one item
      expenses = expenses.filter((exp) =>
        exp.spendItems.some((item) => item.paid_by === req.user.id)
      );
    } else if (filter === 'i_owe') {
      // Expenses where user owes money (included in split, not paid, not self)
      expenses = expenses.filter((exp) =>
        exp.spendItems.some((item) =>
          item.spendMembers.some(
            (sm) =>
              sm.user_id === req.user.id &&
              item.paid_by !== req.user.id &&
              !sm.is_paid
          )
        )
      );
    } else if (member_id) {
      // Expenses involving a specific member
      expenses = expenses.filter((exp) =>
        exp.spendItems.some(
          (item) =>
            item.paid_by === parseInt(member_id) ||
            item.spendMembers.some((sm) => sm.user_id === parseInt(member_id))
        )
      );
    }

    // Calculate total amount for each expense
    const formattedExpenses = expenses.map((exp) => {
      const totalAmount = exp.spendItems.reduce(
        (sum, item) => sum + parseFloat(item.amount),
        0
      );

      // Calculate user's share in this expense
      let userShare = 0;
      exp.spendItems.forEach((item) => {
        const memberRow = item.spendMembers.find(
          (sm) => sm.user_id === req.user.id && item.paid_by !== req.user.id
        );
        if (memberRow && !memberRow.is_paid) {
          userShare += parseFloat(memberRow.final_amount);
        }
      });

      return {
        id: exp.id,
        title: exp.title,
        date: exp.date,
        category: exp.category,
        created_by: exp.creator,
        total_amount: parseFloat(totalAmount.toFixed(2)),
        user_share: parseFloat(userShare.toFixed(2)),
        item_count: exp.spendItems.length,
        spendItems: exp.spendItems,
      };
    });

    return res.status(200).json({
      success: true,
      data: { expenses: formattedExpenses },
    });
  } catch (error) {
    console.error('Get Expenses Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses.',
    });
  }
};

/**
 * POST /api/rooms/:id/expenses
 * Create new expense with spend items and members in one request
 */
const createExpense = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const roomId = req.params.id;
    const { title, category_id, date, items } = req.body;

    // Validate required fields
    if (!title || !category_id || !date) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Title, category, and date are required',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'At least one spend item is required',
      });
    }

    // Verify category belongs to this room
    const category = await Category.findOne({
      where: { id: category_id, room_id: roomId },
    });

    if (!category) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Category not found in this room',
      });
    }

    // Create the expense
    const expense = await Expense.create(
      {
        room_id: roomId,
        category_id,
        title,
        date,
        created_by: req.user.id,
      },
      { transaction: t }
    );

    // Create spend items and their members
    for (const item of items) {
      if (!item.description || !item.amount || !item.paid_by || !item.members || item.members.length === 0) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Each item requires description, amount, paid_by, and at least one member',
        });
      }

      const spendItem = await SpendItem.create(
        {
          expense_id: expense.id,
          description: item.description,
          amount: parseFloat(item.amount),
          paid_by: item.paid_by,
          split_type: item.split_type || 'equal',
        },
        { transaction: t }
      );

      // Calculate member splits
      const memberData = calculateSpendMembers({
        amount: item.amount,
        splitType: item.split_type || 'equal',
        members: item.members,
      });

      // Create spend member records
      const spendMembers = memberData.map((m) => ({
        spend_item_id: spendItem.id,
        ...m,
      }));

      await SpendMember.bulkCreate(spendMembers, { transaction: t });
    }

    await t.commit();

    // Send notifications to all room members (except creator)
    const roomMembers = await UserRoom.findAll({
      where: { room_id: roomId, status: 'active', user_id: { [Op.ne]: req.user.id } },
    });

    for (const member of roomMembers) {
      await Notification.create({
        user_id: member.user_id,
        room_id: parseInt(roomId),
        type: 'spend_added',
        message: `${req.user.name} added a new expense: ${title}`,
        reference_id: expense.id,
        reference_type: 'spend',
      });
    }

    // Fetch the complete expense with all associations
    const fullExpense = await Expense.findByPk(expense.id, {
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        {
          model: SpendItem,
          as: 'spendItems',
          include: [
            { model: User, as: 'payer', attributes: ['id', 'name'] },
            {
              model: SpendMember,
              as: 'spendMembers',
              include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
            },
          ],
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      data: { expense: fullExpense },
    });
  } catch (error) {
    await t.rollback();
    console.error('Create Expense Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create expense.',
    });
  }
};

/**
 * GET /api/rooms/:id/expenses/:expId
 * Get full expense detail with all items and member splits
 */
const getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      where: { id: req.params.expId, room_id: req.params.id },
      include: [
        { model: Category, as: 'category' },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        {
          model: SpendItem,
          as: 'spendItems',
          include: [
            { model: User, as: 'payer', attributes: ['id', 'name'] },
            {
              model: SpendMember,
              as: 'spendMembers',
              include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
            },
          ],
        },
      ],
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    // Calculate total amount
    const totalAmount = expense.spendItems.reduce(
      (sum, item) => sum + parseFloat(item.amount),
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        expense: {
          ...expense.toJSON(),
          total_amount: parseFloat(totalAmount.toFixed(2)),
        },
      },
    });
  } catch (error) {
    console.error('Get Expense Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch expense details.',
    });
  }
};

/**
 * DELETE /api/rooms/:id/expenses/:expId
 * Delete expense and all related items and members (Admin or creator)
 */
const deleteExpense = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const expense = await Expense.findOne({
      where: { id: req.params.expId, room_id: req.params.id },
    });

    if (!expense) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    // Check permission: admin or creator
    if (expense.created_by !== req.user.id && req.userRoom.role !== 'admin' && !req.user.is_super_admin) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: 'Only admin or expense creator can delete this expense',
      });
    }

    // Delete in order: SpendMembers → SpendItems → Expense
    const spendItems = await SpendItem.findAll({
      where: { expense_id: expense.id },
      attributes: ['id'],
    });
    const itemIds = spendItems.map((si) => si.id);

    if (itemIds.length > 0) {
      await SpendMember.destroy({
        where: { spend_item_id: { [Op.in]: itemIds } },
        transaction: t,
      });
    }

    await SpendItem.destroy({ where: { expense_id: expense.id }, transaction: t });
    await expense.destroy({ transaction: t });

    await t.commit();

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    await t.rollback();
    console.error('Delete Expense Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete expense.',
    });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  getExpenseById,
  deleteExpense,
};
