/**
 * Card.js — Standard card container
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';

const Card = ({ children, style, onPress, activeOpacity = 0.7 }) => {
  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, style]}
        onPress={onPress}
        activeOpacity={activeOpacity}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: StyleConfig.colors.card,
    borderRadius: StyleConfig.radius.lg,
    padding: StyleConfig.spacing.lg,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
    ...StyleConfig.shadows.sm,
  },
});

export default Card;
