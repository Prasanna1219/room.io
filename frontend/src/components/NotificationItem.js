/**
 * NotificationItem.js — Notification row
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';
import { timeAgo } from '../utils/formatDate';

const TYPE_ICONS = {
  join_request: '🔔',
  join_approved: '✅',
  join_rejected: '❌',
  spend_added: '💰',
  marked_paid: '✓',
  member_removed: '👋',
  category_added: '📁',
};

const NotificationItem = ({ notification, onPress }) => {
  const icon = TYPE_ICONS[notification.type] || '📌';

  return (
    <TouchableOpacity
      style={[styles.container, !notification.is_read && styles.unread]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.content}>
        <Text style={styles.message} numberOfLines={2}>
          {notification.message}
        </Text>
        <View style={styles.meta}>
          {notification.room && (
            <Text style={styles.roomName}>{notification.room.name}</Text>
          )}
          <Text style={styles.time}>{timeAgo(notification.created_at)}</Text>
        </View>
      </View>
      {!notification.is_read && <View style={styles.dot} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: StyleConfig.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: StyleConfig.colors.border,
    gap: 12,
  },
  unread: {
    backgroundColor: 'rgba(108, 92, 231, 0.05)',
  },
  icon: {
    fontSize: 20,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  message: {
    color: StyleConfig.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  roomName: {
    color: StyleConfig.colors.primaryLight,
    fontSize: 12,
    fontWeight: '500',
  },
  time: {
    color: StyleConfig.colors.textMuted,
    fontSize: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: StyleConfig.colors.primary,
    marginTop: 6,
  },
});

export default NotificationItem;
