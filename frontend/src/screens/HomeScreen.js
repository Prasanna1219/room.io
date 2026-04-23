/**
 * HomeScreen.js — My Rooms list (Screen 8)
 */

import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import StyleConfig from '../styles/config';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';

const HomeScreen = ({ navigation }) => {
  const { rooms, isLoading, fetchRooms, setCurrentRoom } = useRoomStore();
  const { user, hasRooms } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchRooms();
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!hasRooms && rooms.length === 0 && !isLoading) {
      // First time user — show GetStarted
    }
  }, [hasRooms, rooms]);

  const handleRoomPress = (room) => {
    setCurrentRoom(room);
    navigation.navigate('RoomTabs', { roomId: room.id, roomName: room.name });
  };

  const onRefresh = useCallback(() => {
    fetchRooms();
    fetchNotifications();
  }, []);

  const renderRoom = ({ item: room }) => (
    <Card onPress={() => handleRoomPress(room)} style={styles.roomCard}>
      <View style={styles.roomHeader}>
        <Text style={styles.roomName}>{room.name}</Text>
        <Badge text={room.role === 'admin' ? 'Admin' : 'Member'} variant={room.role === 'admin' ? 'admin' : 'member'} />
      </View>
      <View style={styles.roomMeta}>
        <Text style={styles.roomLocation}>📍 {room.area}, {room.city}</Text>
        <Text style={styles.memberCount}>👥 {room.member_count} members</Text>
      </View>
      {room.status === 'pending' && (
        <View style={styles.pendingBanner}>
          <Text style={styles.pendingText}>⏳ Waiting for admin approval</Text>
        </View>
      )}
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>Room.io</Text>
          <Text style={styles.greeting}>Hey, {user?.name?.split(' ')[0]} 👋</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.notifBtn}>
          <Text style={styles.notifIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Section Title */}
      <Text style={styles.sectionTitle}>My Rooms</Text>

      {/* Room List */}
      {rooms.length === 0 && !isLoading ? (
        <EmptyState
          icon="🏠"
          title="No rooms yet"
          message="Create a new room or join one with a code from your roommate"
        />
      ) : (
        <FlatList
          data={rooms}
          renderItem={renderRoom}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={StyleConfig.colors.primary} />}
        />
      )}

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <Button title="🏠 Create Room" onPress={() => navigation.navigate('CreateRoom')} style={styles.actionBtn} />
        <Button title="🔑 Join Room" variant="outlined" onPress={() => navigation.navigate('JoinRoom')} style={styles.actionBtn} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 54, paddingBottom: 8 },
  logo: { fontSize: 24, fontWeight: '800', color: StyleConfig.colors.primary },
  greeting: { fontSize: 14, color: StyleConfig.colors.textSecondary, marginTop: 2 },
  notifBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: StyleConfig.colors.surface, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  notifIcon: { fontSize: 20 },
  badge: { position: 'absolute', top: -2, right: -2, backgroundColor: StyleConfig.colors.danger, borderRadius: 8, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: StyleConfig.colors.text, paddingHorizontal: 24, marginTop: 20, marginBottom: 12 },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  roomCard: { marginBottom: 12 },
  roomHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  roomName: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, flex: 1, marginRight: 8 },
  roomMeta: { flexDirection: 'row', gap: 16 },
  roomLocation: { fontSize: 13, color: StyleConfig.colors.textSecondary },
  memberCount: { fontSize: 13, color: StyleConfig.colors.textSecondary },
  pendingBanner: { marginTop: 8, padding: 8, borderRadius: 8, backgroundColor: 'rgba(253, 203, 110, 0.1)' },
  pendingText: { color: StyleConfig.colors.warning, fontSize: 12, textAlign: 'center' },
  bottomActions: { flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingVertical: 16, borderTopWidth: 1, borderTopColor: StyleConfig.colors.border, backgroundColor: StyleConfig.colors.bg },
  actionBtn: { flex: 1 },
});

export default HomeScreen;
