/**
 * EmptyState.js — Empty state with illustration and CTA
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';
import Button from './Button';

const EmptyState = ({ icon = '📭', title, message, actionTitle, onAction }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionTitle && onAction && (
        <Button title={actionTitle} onPress={onAction} style={styles.button} size="sm" />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  icon: {
    fontSize: 56,
    marginBottom: 16,
  },
  title: {
    color: StyleConfig.colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: StyleConfig.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  button: {
    minWidth: 160,
  },
});

export default EmptyState;
