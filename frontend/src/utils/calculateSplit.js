/**
 * calculateSplit.js — Frontend split calculation helpers
 */

/**
 * Calculate equal split amount
 */
export const calculateEqualSplit = (amount, memberCount) => {
  if (!amount || memberCount <= 0) return 0;
  return parseFloat((parseFloat(amount) / memberCount).toFixed(2));
};

/**
 * Calculate percentage split amount
 */
export const calculatePercentageSplit = (amount, percentage) => {
  if (!amount || !percentage) return 0;
  return parseFloat(((parseFloat(percentage) / 100) * parseFloat(amount)).toFixed(2));
};

/**
 * Validate custom split totals
 */
export const validateCustomSplit = (amounts, totalAmount) => {
  const sum = amounts.reduce((acc, val) => acc + (parseFloat(val) || 0), 0);
  return Math.abs(sum - parseFloat(totalAmount)) <= 0.01;
};

/**
 * Validate percentage split totals
 */
export const validatePercentageSplit = (percentages) => {
  const sum = percentages.reduce((acc, val) => acc + (parseFloat(val) || 0), 0);
  return Math.abs(sum - 100) <= 0.01;
};

/**
 * Get user initials from name
 */
export const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};
