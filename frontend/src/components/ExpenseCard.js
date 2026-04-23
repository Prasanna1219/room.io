/**
 * ExpenseCard.js — Expense list item card
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';
import Badge from './Badge';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';

const ExpenseCard = ({ expense, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.topRow}>
        <View style={styles.titleSection}>
          <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
          <Badge
            text={expense.category?.name || 'General'}
            variant="category"
            size="xs"
          />
        </View>
        <Text style={styles.amount}>
          {formatCurrency(expense.total_amount)}
        </Text>
      </View>
      <View style={styles.bottomRow}>
        <Text style={styles.date}>{formatDate(expense.date)}</Text>
        <Text style={styles.creator}>by {expense.created_by?.name}</Text>
        {expense.user_share > 0 && (
          <Text style={styles.share}>
            Your share: {formatCurrency(expense.user_share)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: StyleConfig.colors.card,
    borderRadius: StyleConfig.radius.lg,
    padding: StyleConfig.spacing.lg,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
    marginBottom: StyleConfig.spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleSection: {
    flex: 1,
    gap: 6,
    marginRight: 12,
  },
  title: {
    color: StyleConfig.colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  amount: {
    color: StyleConfig.colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  date: {
    color: StyleConfig.colors.textMuted,
    fontSize: 12,
  },
  creator: {
    color: StyleConfig.colors.textSecondary,
    fontSize: 12,
  },
  share: {
    color: StyleConfig.colors.warning,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 'auto',
  },
});

export default ExpenseCard;
