/**
 * formatCurrency.js — Currency formatting utility
 */

/**
 * Format a number as Indian Rupee currency
 * @param {number} amount
 * @param {string} symbol - Currency symbol (default: '₹')
 * @returns {string}
 */
export const formatCurrency = (amount, symbol = '₹') => {
  if (amount === null || amount === undefined) return `${symbol}0`;
  const num = parseFloat(amount);
  if (isNaN(num)) return `${symbol}0`;

  // Use Indian number system formatting
  const formatted = num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });

  return `${symbol}${formatted}`;
};

/**
 * Format a number as compact currency (e.g., 1.2K, 10K)
 */
export const formatCompactCurrency = (amount, symbol = '₹') => {
  const num = parseFloat(amount);
  if (isNaN(num)) return `${symbol}0`;

  if (num >= 100000) return `${symbol}${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${symbol}${(num / 1000).toFixed(1)}K`;
  return formatCurrency(num, symbol);
};
