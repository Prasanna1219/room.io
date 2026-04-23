/**
 * settlement.controller.js — Settlement controller
 * 
 * Handles marking spend member records as paid and
 * retrieving detailed settlement info.
 */

const { SpendMember, SpendItem, User, Notification, Expense } = require('../models');

/**
 * PUT /api/spend-members/:id/paid
 * Mark a specific spend member record as paid
 * Both the payer (paid_by in SpendItems) and the ower (user_id in SpendMembers) can mark as paid
 */
const markAsPaid = async (req, res) => {
  try {
    const spendMember = await SpendMember.findByPk(req.params.id, {
      include: [
        {
          model: SpendItem,
          as: 'spendItem',
          include: [
            { model: User, as: 'payer', attributes: ['id', 'name'] },
            {
              model: Expense,
              as: 'expense',
              attributes: ['id', 'room_id', 'title'],
            },
          ],
        },
        { model: User, as: 'user', attributes: ['id', 'name'] },
      ],
    });

    if (!spendMember) {
      return res.status(404).json({
        success: false,
        message: 'Spend member record not found',
      });
    }

    // Check permission: only payer or ower can mark as paid
    const isPayer = spendMember.spendItem.paid_by === req.user.id;
    const isOwer = spendMember.user_id === req.user.id;

    if (!isPayer && !isOwer && !req.user.is_super_admin) {
      return res.status(403).json({
        success: false,
        message: 'Only the payer or the person who owes can mark this as paid',
      });
    }

    if (spendMember.is_paid) {
      return res.status(400).json({
        success: false,
        message: 'This item is already marked as paid',
      });
    }

    // Mark as paid
    spendMember.is_paid = true;
    spendMember.paid_at = new Date();
    spendMember.marked_by = req.user.id;
    await spendMember.save();

    // Send notification to the other party
    const notifyUserId = isPayer ? spendMember.user_id : spendMember.spendItem.paid_by;
    const markerName = req.user.name;

    await Notification.create({
      user_id: notifyUserId,
      room_id: spendMember.spendItem.expense.room_id,
      type: 'marked_paid',
      message: `${markerName} marked "${spendMember.spendItem.description}" as paid (₹${spendMember.final_amount})`,
      reference_id: spendMember.spend_item_id,
      reference_type: 'spend',
    });

    return res.status(200).json({
      success: true,
      message: 'Marked as paid',
      data: {
        id: spendMember.id,
        is_paid: true,
        paid_at: spendMember.paid_at,
        marked_by: req.user.id,
      },
    });
  } catch (error) {
    console.error('Mark as Paid Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark as paid.',
    });
  }
};

/**
 * PUT /api/spend-members/bulk-paid
 * Mark multiple spend member records as paid (for settling with a member)
 */
const bulkMarkAsPaid = async (req, res) => {
  try {
    const { spend_member_ids } = req.body;

    if (!spend_member_ids || !Array.isArray(spend_member_ids) || spend_member_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'spend_member_ids array is required',
      });
    }

    const spendMembers = await SpendMember.findAll({
      where: { id: spend_member_ids, is_paid: false },
      include: [
        {
          model: SpendItem,
          as: 'spendItem',
          attributes: ['paid_by'],
        },
      ],
    });

    // Verify permission for each record
    for (const sm of spendMembers) {
      const isPayer = sm.spendItem.paid_by === req.user.id;
      const isOwer = sm.user_id === req.user.id;
      if (!isPayer && !isOwer && !req.user.is_super_admin) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to mark some of these items as paid',
        });
      }
    }

    // Bulk update
    await SpendMember.update(
      {
        is_paid: true,
        paid_at: new Date(),
        marked_by: req.user.id,
      },
      {
        where: { id: spend_member_ids, is_paid: false },
      }
    );

    return res.status(200).json({
      success: true,
      message: `${spendMembers.length} items marked as paid`,
    });
  } catch (error) {
    console.error('Bulk Mark as Paid Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark items as paid.',
    });
  }
};

module.exports = {
  markAsPaid,
  bulkMarkAsPaid,
};
