/**
 * member.api.js — Member API calls
 */

import apiClient from './client';

export const memberAPI = {
  getMembers: (roomId) => apiClient.get(`/rooms/${roomId}/members`),
  updatePermissions: (roomId, userId, data) =>
    apiClient.put(`/rooms/${roomId}/members/${userId}/permissions`, data),
};
