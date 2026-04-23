/**
 * Badge.js — Role and category badge
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';

const Badge = ({ text, variant = 'default', size = 'sm' }) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'admin':
        return { bg: 'rgba(108, 92, 231, 0.2)', text: StyleConfig.colors.primary };
      case 'member':
        return { bg: 'rgba(0, 206, 201, 0.2)', text: StyleConfig.colors.secondary };
      case 'pending':
        return { bg: 'rgba(253, 203, 110, 0.2)', text: StyleConfig.colors.warning };
      case 'success':
        return { bg: 'rgba(0, 184, 148, 0.2)', text: StyleConfig.colors.success };
      case 'danger':
        return { bg: 'rgba(255, 107, 107, 0.2)', text: StyleConfig.colors.danger };
      case 'category':
        return { bg: 'rgba(162, 155, 254, 0.15)', text: StyleConfig.colors.primaryLight };
      default:
        return { bg: StyleConfig.colors.glass, text: StyleConfig.colors.textSecondary };
    }
  };

  const variantColors = getVariantStyle();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: variantColors.bg },
        size === 'xs' && styles.xs,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: variantColors.text },
          size === 'xs' && styles.xsText,
        ]}
      >
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: StyleConfig.radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  xs: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  xsText: {
    fontSize: 9,
  },
});

export default Badge;
