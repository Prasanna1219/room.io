/**
 * NotificationsScreen.js — Notifications Tab (Screen 16)
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import StyleConfig from '../styles/config';
import NotificationItem from '../components/NotificationItem';
import EmptyState from '../components/EmptyState';
import useNotificationStore from '../store/notificationStore';

const NotificationsScreen = () => {
  const { notifications, isLoading, unreadCount, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handlePress = (notification) => {
    if (!notification.is_read) markAsRead(notification.id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllAsRead}>
            <Text style={styles.markAll}>Mark All Read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        renderItem={({ item }) => (
          <NotificationItem notification={item} onPress={() => handlePress(item)} />
        )}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchNotifications} tintColor={StyleConfig.colors.primary} />}
        ListEmptyComponent={!isLoading && <EmptyState icon="🔔" title="No notifications" message="You're all caught up!" />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 54, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text },
  markAll: { color: StyleConfig.colors.primary, fontSize: 13, fontWeight: '600' },
});

export default NotificationsScreen;
