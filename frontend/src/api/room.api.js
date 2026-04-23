/**
 * room.api.js — Room API calls
 */

import apiClient from './client';

export const roomAPI = {
  getMyRooms: () => apiClient.get('/rooms'),
  createRoom: (data) => apiClient.post('/rooms', data),
  getRoomById: (id) => apiClient.get(`/rooms/${id}`),
  updateRoom: (id, data) => apiClient.put(`/rooms/${id}`, data),
  deleteRoom: (id) => apiClient.delete(`/rooms/${id}`),
  joinRoom: (data) => apiClient.post('/rooms/join', data),
  approveJoinRequest: (roomId, userId) => apiClient.post(`/rooms/${roomId}/approve/${userId}`),
  rejectJoinRequest: (roomId, userId) => apiClient.post(`/rooms/${roomId}/reject/${userId}`),
  removeMember: (roomId, userId) => apiClient.post(`/rooms/${roomId}/remove/${userId}`),
  getSettlement: (roomId) => apiClient.get(`/rooms/${roomId}/settlement`),
  regenerateCode: (roomId) => apiClient.post(`/rooms/${roomId}/regenerate-code`),
};
