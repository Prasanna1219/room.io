/**
 * expense.api.js — Expense API calls
 */

import apiClient from './client';

export const expenseAPI = {
  getExpenses: (roomId, params = {}) =>
    apiClient.get(`/rooms/${roomId}/expenses`, { params }),
  createExpense: (roomId, data) =>
    apiClient.post(`/rooms/${roomId}/expenses`, data),
  getExpenseById: (roomId, expId) =>
    apiClient.get(`/rooms/${roomId}/expenses/${expId}`),
  deleteExpense: (roomId, expId) =>
    apiClient.delete(`/rooms/${roomId}/expenses/${expId}`),
};
