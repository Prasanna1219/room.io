/**
 * authStore.js — Authentication state management
 * 
 * Manages user session, token, and auth flow.
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../api/auth.api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  hasRooms: false,

  // Initialize auth state from AsyncStorage
  initialize: async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const userData = await AsyncStorage.getItem('user_data');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        set({ user, token, isAuthenticated: true, isLoading: false });
        
        // Verify token is still valid
        try {
          const response = await authAPI.getProfile();
          set({ 
            user: response.data.data.user, 
            hasRooms: response.data.data.hasRooms,
          });
          await AsyncStorage.setItem('user_data', JSON.stringify(response.data.data.user));
        } catch (error) {
          // Token expired
          await get().logout();
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Auth init error:', error);
      set({ isLoading: false });
    }
  },

  // Register a new user
  register: async (data) => {
    try {
      const response = await authAPI.register(data);
      const { user, token } = response.data.data;
      
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
      
      set({ user, token, isAuthenticated: true, hasRooms: false });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      return { success: false, message };
    }
  },

  // Login
  login: async (data) => {
    try {
      const response = await authAPI.login(data);
      const { user, token, hasRooms } = response.data.data;
      
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
      
      set({ user, token, isAuthenticated: true, hasRooms });
      return { success: true, hasRooms };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, message };
    }
  },

  // Logout
  logout: async () => {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user_data');
    set({ user: null, token: null, isAuthenticated: false, hasRooms: false, isLoading: false });
  },

  // Update profile
  updateProfile: async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      const user = response.data.data.user;
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
      set({ user });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      return { success: false, message };
    }
  },

  // Change password
  changePassword: async (data) => {
    try {
      await authAPI.changePassword(data);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Password change failed';
      return { success: false, message };
    }
  },

  setHasRooms: (val) => set({ hasRooms: val }),
}));

export default useAuthStore;
