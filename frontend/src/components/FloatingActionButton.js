/**
 * FloatingActionButton.js — FAB for adding expenses
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';

const FloatingActionButton = ({ onPress, icon = '+' }) => {
  return (
    <TouchableOpacity style={styles.fab} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.icon}>{icon}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: StyleConfig.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...StyleConfig.shadows.glow,
  },
  icon: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
  },
});

export default FloatingActionButton;
