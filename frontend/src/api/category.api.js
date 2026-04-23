/**
 * category.api.js — Category API calls
 */

import apiClient from './client';

export const categoryAPI = {
  getCategories: (roomId) => apiClient.get(`/rooms/${roomId}/categories`),
  createCategory: (roomId, data) => apiClient.post(`/rooms/${roomId}/categories`, data),
  deleteCategory: (roomId, catId) => apiClient.delete(`/rooms/${roomId}/categories/${catId}`),
};
