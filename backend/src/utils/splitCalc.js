/**
 * splitCalc.js — Split & settlement calculation utilities
 * 
 * Handles equal, custom, and percentage split calculations,
 * plus net settlement logic between room members.
 */

const { SpendItem, SpendMember, UserRoom, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Calculate equal split amount
 * @param {number} amount - Total amount to split
 * @param {number} memberCount - Number of members to split between
 * @returns {number} Per-person amount (rounded to 2 decimal places)
 */
const calculateEqualSplit = (amount, memberCount) => {
  if (memberCount <= 0) throw new Error('Member count must be greater than 0');
  return parseFloat((amount / memberCount).toFixed(2));
};

/**
 * Validate custom split amounts
 * @param {Array<number>} amounts - Array of custom amounts
 * @param {number} totalAmount - Expected total
 * @returns {{ valid: boolean, message: string }}
 */
const validateCustomSplit = (amounts, totalAmount) => {
  const sum = amounts.reduce((acc, val) => acc + parseFloat(val), 0);
  const diff = Math.abs(sum - parseFloat(totalAmount));
  
  if (diff > 0.01) {
    return {
      valid: false,
      message: `Custom amounts sum to ${sum.toFixed(2)} but total is ${totalAmount}. Difference: ${diff.toFixed(2)}`,
    };
  }
  return { valid: true, message: 'Valid' };
};

/**
 * Validate percentage split
 * @param {Array<number>} percentages - Array of percentages
 * @returns {{ valid: boolean, message: string }}
 */
const validatePercentageSplit = (percentages) => {
  const sum = percentages.reduce((acc, val) => acc + parseFloat(val), 0);
  const diff = Math.abs(sum - 100);

  if (diff > 0.01) {
    return {
      valid: false,
      message: `Percentages sum to ${sum.toFixed(2)}% but must equal 100%.`,
    };
  }
  return { valid: true, message: 'Valid' };
};

/**
 * Calculate final amount from percentage
 * @param {number} totalAmount - Total item amount
 * @param {number} percentage - Member's percentage
 * @returns {number} Calculated amount
 */
const calculatePercentageAmount = (totalAmount, percentage) => {
  return parseFloat(((percentage / 100) * totalAmount).toFixed(2));
};

/**
 * Calculate spend member records for a spend item
 * @param {Object} params
 * @param {number} params.amount - Item amount
 * @param {string} params.splitType - 'equal', 'custom', or 'percentage'
 * @param {Array<Object>} params.members - Array of { user_id, custom_amount?, percentage? }
 * @returns {Array<Object>} Array of spend member data ready for bulk insert
 */
const calculateSpendMembers = ({ amount, splitType, members }) => {
  const parsedAmount = parseFloat(amount);

  switch (splitType) {
    case 'equal': {
      const perPerson = calculateEqualSplit(parsedAmount, members.length);
      return members.map((m) => ({
        user_id: m.user_id,
        final_amount: perPerson,
        percentage: null,
        custom_amount: null,
      }));
    }

    case 'custom': {
      const amounts = members.map((m) => m.custom_amount);
      const validation = validateCustomSplit(amounts, parsedAmount);
      if (!validation.valid) throw new Error(validation.message);

      return members.map((m) => ({
        user_id: m.user_id,
        custom_amount: parseFloat(m.custom_amount),
        final_amount: parseFloat(m.custom_amount),
        percentage: null,
      }));
    }

    case 'percentage': {
      const percentages = members.map((m) => m.percentage);
      const validation = validatePercentageSplit(percentages);
      if (!validation.valid) throw new Error(validation.message);

      return members.map((m) => ({
        user_id: m.user_id,
        percentage: parseFloat(m.percentage),
        final_amount: calculatePercentageAmount(parsedAmount, m.percentage),
        custom_amount: null,
      }));
    }

    default:
      throw new Error(`Invalid split type: ${splitType}`);
  }
};

/**
 * Calculate net settlement balances between all members in a room
 * 
 * Logic:
 * 1. For each spend item, find all SpendMember rows where is_paid is false
 * 2. Ignore rows where user_id === paid_by (self payment)
 * 3. For each pair (A, B): sum amounts A owes B and B owes A
 * 4. Net = A owes B - B owes A
 * 5. If net > 0: A pays B. If net < 0: B pays A.
 * 
 * @param {number} roomId - The room ID
 * @returns {Promise<Array>} Array of { from, to, fromName, toName, amount, details }
 */
const calculateNetSettlement = async (roomId) => {
  // Get all spend items for this room with unpaid spend members
  const { Expense } = require('../models');

  const expenses = await Expense.findAll({
    where: { room_id: roomId },
    include: [
      {
        model: SpendItem,
        as: 'spendItems',
        include: [
          {
            model: SpendMember,
            as: 'spendMembers',
            where: { is_paid: false },
            required: false,
            include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
          },
          {
            model: User,
            as: 'payer',
            attributes: ['id', 'name'],
          },
        ],
      },
    ],
  });

  // Build a debt map: debts[debtorId][creditorId] = totalAmount
  const debts = {};
  const userNames = {};

  for (const expense of expenses) {
    for (const item of expense.spendItems) {
      const payerId = item.paid_by;
      userNames[payerId] = item.payer.name;

      for (const member of item.spendMembers) {
        const debtorId = member.user_id;
        userNames[debtorId] = member.user.name;

        // Skip self-payment (you don't owe yourself)
        if (debtorId === payerId) continue;

        if (!debts[debtorId]) debts[debtorId] = {};
        if (!debts[debtorId][payerId]) debts[debtorId][payerId] = 0;

        debts[debtorId][payerId] += parseFloat(member.final_amount);
      }
    }
  }

  // Calculate net balances between each pair
  const settlements = [];
  const processed = new Set();

  for (const debtorId of Object.keys(debts)) {
    for (const creditorId of Object.keys(debts[debtorId])) {
      const pairKey = [Math.min(debtorId, creditorId), Math.max(debtorId, creditorId)].join('-');
      if (processed.has(pairKey)) continue;
      processed.add(pairKey);

      const aOwesB = (debts[debtorId] && debts[debtorId][creditorId]) || 0;
      const bOwesA = (debts[creditorId] && debts[creditorId][debtorId]) || 0;
      const net = parseFloat((aOwesB - bOwesA).toFixed(2));

      if (net === 0) continue;

      if (net > 0) {
        settlements.push({
          from: parseInt(debtorId),
          to: parseInt(creditorId),
          fromName: userNames[debtorId],
          toName: userNames[creditorId],
          amount: net,
        });
      } else {
        settlements.push({
          from: parseInt(creditorId),
          to: parseInt(debtorId),
          fromName: userNames[creditorId],
          toName: userNames[debtorId],
          amount: Math.abs(net),
        });
      }
    }
  }

  return settlements;
};

module.exports = {
  calculateEqualSplit,
  validateCustomSplit,
  validatePercentageSplit,
  calculatePercentageAmount,
  calculateSpendMembers,
  calculateNetSettlement,
};
