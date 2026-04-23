/**
 * expenseStore.js — Expense state management
 */

import { create } from 'zustand';
import { expenseAPI } from '../api/expense.api';
import { settlementAPI } from '../api/settlement.api';

const useExpenseStore = create((set, get) => ({
  expenses: [],
  currentExpense: null,
  filter: 'all',
  isLoading: false,
  
  // Temporary state for creating expenses
  newExpenseItems: [],

  // Fetch expenses for a room
  fetchExpenses: async (roomId, params = {}) => {
    set({ isLoading: true });
    try {
      const response = await expenseAPI.getExpenses(roomId, params);
      set({ expenses: response.data.data.expenses, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Create expense
  createExpense: async (roomId, data) => {
    try {
      const response = await expenseAPI.createExpense(roomId, data);
      set((state) => ({
        expenses: [response.data.data.expense, ...state.expenses],
        newExpenseItems: [],
      }));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Get expense detail
  fetchExpenseById: async (roomId, expId) => {
    set({ isLoading: true });
    try {
      const response = await expenseAPI.getExpenseById(roomId, expId);
      set({ currentExpense: response.data.data.expense, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Delete expense
  deleteExpense: async (roomId, expId) => {
    try {
      await expenseAPI.deleteExpense(roomId, expId);
      set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== expId),
        currentExpense: null,
      }));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Mark spend member as paid
  markAsPaid: async (spendMemberId) => {
    try {
      await settlementAPI.markAsPaid(spendMemberId);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Bulk mark as paid
  bulkMarkAsPaid: async (ids) => {
    try {
      await settlementAPI.bulkMarkAsPaid(ids);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Temp items for new expense form
  addNewExpenseItem: (item) =>
    set((state) => ({ newExpenseItems: [...state.newExpenseItems, item] })),
  removeNewExpenseItem: (index) =>
    set((state) => ({
      newExpenseItems: state.newExpenseItems.filter((_, i) => i !== index),
    })),
  clearNewExpenseItems: () => set({ newExpenseItems: [] }),

  setFilter: (filter) => set({ filter }),
  setCurrentExpense: (expense) => set({ currentExpense: expense }),
}));

export default useExpenseStore;
