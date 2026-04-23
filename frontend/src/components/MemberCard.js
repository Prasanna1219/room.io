/**
 * MemberCard.js — Member list item
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';
import Avatar from './Avatar';
import Badge from './Badge';
import { formatDate } from '../utils/formatDate';

const MemberCard = ({ member, onPress, showDues = false }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Avatar name={member.name} size={44} />
      <View style={styles.info}>
        <Text style={styles.name}>{member.name}</Text>
        <Text style={styles.joinDate}>
          Joined {formatDate(member.joined_at)}
        </Text>
      </View>
      <View style={styles.right}>
        <Badge
          text={member.role === 'admin' ? 'Admin' : 'Member'}
          variant={member.role === 'admin' ? 'admin' : 'member'}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: StyleConfig.colors.card,
    borderRadius: StyleConfig.radius.lg,
    padding: StyleConfig.spacing.md,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
    marginBottom: StyleConfig.spacing.sm,
    gap: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    color: StyleConfig.colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  joinDate: {
    color: StyleConfig.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
});

export default MemberCard;
