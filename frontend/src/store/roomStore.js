/**
 * roomStore.js — Room state management
 * 
 * Manages rooms list, current room, members, and categories.
 */

import { create } from 'zustand';
import { roomAPI } from '../api/room.api';
import { memberAPI } from '../api/member.api';
import { categoryAPI } from '../api/category.api';

const useRoomStore = create((set, get) => ({
  rooms: [],
  currentRoom: null,
  members: { active: [], pending: [] },
  categories: [],
  settlements: [],
  isLoading: false,

  // Fetch all rooms for current user
  fetchRooms: async () => {
    set({ isLoading: true });
    try {
      const response = await roomAPI.getMyRooms();
      set({ rooms: response.data.data.rooms, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Create a new room
  createRoom: async (data) => {
    try {
      const response = await roomAPI.createRoom(data);
      const newRoom = response.data.data.room;
      set((state) => ({ rooms: [{ ...newRoom, role: 'admin', status: 'active', member_count: 1 }, ...state.rooms] }));
      return { success: true, room: newRoom };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Get room details
  fetchRoomById: async (id) => {
    set({ isLoading: true });
    try {
      const response = await roomAPI.getRoomById(id);
      set({ currentRoom: response.data.data.room, isLoading: false });
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Update room info
  updateRoom: async (id, data) => {
    try {
      const response = await roomAPI.updateRoom(id, data);
      set({ currentRoom: response.data.data.room });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Delete room
  deleteRoom: async (id) => {
    try {
      await roomAPI.deleteRoom(id);
      set((state) => ({
        rooms: state.rooms.filter((r) => r.id !== id),
        currentRoom: null,
      }));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Join room
  joinRoom: async (data) => {
    try {
      const response = await roomAPI.joinRoom(data);
      return { success: true, message: response.data.message, roomName: response.data.data?.room_name };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Fetch members
  fetchMembers: async (roomId) => {
    try {
      const response = await memberAPI.getMembers(roomId);
      set({ members: response.data.data });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Approve join request
  approveJoinRequest: async (roomId, userId) => {
    try {
      await roomAPI.approveJoinRequest(roomId, userId);
      await get().fetchMembers(roomId);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Reject join request
  rejectJoinRequest: async (roomId, userId) => {
    try {
      await roomAPI.rejectJoinRequest(roomId, userId);
      await get().fetchMembers(roomId);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Remove member
  removeMember: async (roomId, userId) => {
    try {
      await roomAPI.removeMember(roomId, userId);
      await get().fetchMembers(roomId);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Update permissions
  updatePermissions: async (roomId, userId, data) => {
    try {
      await memberAPI.updatePermissions(roomId, userId, data);
      await get().fetchMembers(roomId);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Fetch categories
  fetchCategories: async (roomId) => {
    try {
      const response = await categoryAPI.getCategories(roomId);
      set({ categories: response.data.data.categories });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Create category
  createCategory: async (roomId, data) => {
    try {
      const response = await categoryAPI.createCategory(roomId, data);
      set((state) => ({
        categories: [...state.categories, response.data.data.category],
      }));
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Fetch settlements
  fetchSettlements: async (roomId) => {
    try {
      const response = await roomAPI.getSettlement(roomId);
      set({ settlements: response.data.data.settlements });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  // Regenerate join code
  regenerateCode: async (roomId) => {
    try {
      const response = await roomAPI.regenerateCode(roomId);
      set((state) => ({
        currentRoom: state.currentRoom
          ? { ...state.currentRoom, join_code: response.data.data.join_code }
          : null,
      }));
      return { success: true, join_code: response.data.data.join_code };
    } catch (error) {
      return { success: false, message: error.response?.data?.message };
    }
  },

  setCurrentRoom: (room) => set({ currentRoom: room }),
  clearCurrentRoom: () => set({ currentRoom: null, members: { active: [], pending: [] }, categories: [], settlements: [] }),
}));

export default useRoomStore;
