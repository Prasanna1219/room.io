/**
 * formatDate.js — Date formatting utilities
 */

/**
 * Format a date string to readable format
 * @param {string} dateStr - ISO date string or YYYY-MM-DD
 * @returns {string} e.g., "23 Apr 2024"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format date as relative time (e.g., "2 hours ago")
 * @param {string} dateStr
 * @returns {string}
 */
export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return formatDate(dateStr);
};

/**
 * Get today's date as YYYY-MM-DD string
 */
export const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};
