/**
 * spendItem.api.js — Spend item API calls
 */

import apiClient from './client';

export const spendItemAPI = {
  addItem: (expId, data) => apiClient.post(`/expenses/${expId}/items`, data),
  updateItem: (expId, itemId, data) =>
    apiClient.put(`/expenses/${expId}/items/${itemId}`, data),
  deleteItem: (expId, itemId) =>
    apiClient.delete(`/expenses/${expId}/items/${itemId}`),
};
