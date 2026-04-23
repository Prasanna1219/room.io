/**
 * Avatar.js — User avatar component with initials fallback
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';
import { getInitials } from '../utils/calculateSplit';

const AVATAR_COLORS = [
  '#6C5CE7', '#00B894', '#FD79A8', '#FDCB6E',
  '#74B9FF', '#A29BFE', '#FF6B6B', '#00CEC9',
  '#E17055', '#55A3E8',
];

const Avatar = ({ name, size = 40, style, selected = false }) => {
  const initials = getInitials(name);
  const colorIndex = name ? name.charCodeAt(0) % AVATAR_COLORS.length : 0;
  const bgColor = AVATAR_COLORS[colorIndex];

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
        },
        selected && styles.selected,
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
        {initials}
      </Text>
      {selected && (
        <View style={[styles.checkmark, { width: size * 0.35, height: size * 0.35, borderRadius: size * 0.175 }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  selected: {
    borderWidth: 2.5,
    borderColor: StyleConfig.colors.primary,
  },
  checkmark: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: StyleConfig.colors.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default Avatar;
