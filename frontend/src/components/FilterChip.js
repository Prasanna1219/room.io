/**
 * FilterChip.js — Horizontal scrollable filter chips
 */

import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';

const FilterChip = ({ filters, activeFilter, onSelect }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {filters.map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.chip,
            activeFilter === filter.key && styles.activeChip,
          ]}
          onPress={() => onSelect(filter.key)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.chipText,
              activeFilter === filter.key && styles.activeChipText,
            ]}
          >
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: StyleConfig.spacing.lg,
    paddingVertical: StyleConfig.spacing.sm,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: StyleConfig.radius.full,
    backgroundColor: StyleConfig.colors.surface,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
  },
  activeChip: {
    backgroundColor: StyleConfig.colors.primary,
    borderColor: StyleConfig.colors.primary,
  },
  chipText: {
    color: StyleConfig.colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  activeChipText: {
    color: '#FFFFFF',
  },
});

export default FilterChip;
