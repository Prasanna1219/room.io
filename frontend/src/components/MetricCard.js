/**
 * MetricCard.js — Stat display card
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';

const MetricCard = ({ title, value, subtitle, icon, color = StyleConfig.colors.primary }) => {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.header}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: StyleConfig.colors.card,
    borderRadius: StyleConfig.radius.lg,
    padding: StyleConfig.spacing.lg,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
    borderLeftWidth: 3,
    ...StyleConfig.shadows.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  icon: {
    fontSize: 16,
  },
  title: {
    color: StyleConfig.colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: StyleConfig.colors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
});

export default MetricCard;
