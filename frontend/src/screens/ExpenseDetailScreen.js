/**
 * ExpenseDetailScreen.js — Full expense detail (Screen 13)
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Avatar from '../components/Avatar';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import useExpenseStore from '../store/expenseStore';

const ExpenseDetailScreen = ({ navigation, route }) => {
  const { roomId, expenseId } = route?.params || {};
  const { currentExpense, fetchExpenseById, isLoading } = useExpenseStore();

  useEffect(() => {
    if (roomId && expenseId) fetchExpenseById(roomId, expenseId);
  }, [roomId, expenseId]);

  if (!currentExpense) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Expense Detail</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Expense Header */}
      <View style={styles.expenseHeader}>
        <Text style={styles.expenseTitle}>{currentExpense.title}</Text>
        <View style={styles.metaRow}>
          <Badge text={currentExpense.category?.name || 'General'} variant="category" />
          <Text style={styles.date}>{formatDate(currentExpense.date)}</Text>
        </View>
        <Text style={styles.totalAmount}>{formatCurrency(currentExpense.total_amount)}</Text>
        <Text style={styles.totalLabel}>Total Amount</Text>
      </View>

      {/* Spend Items */}
      <Text style={styles.sectionTitle}>Items</Text>
      {currentExpense.spendItems?.map((item) => (
        <Card key={item.id} style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemDesc}>{item.description}</Text>
            <Text style={styles.itemAmount}>{formatCurrency(item.amount)}</Text>
          </View>
          <View style={styles.paidByRow}>
            <Avatar name={item.payer?.name} size={24} />
            <Text style={styles.paidByText}>Paid by {item.payer?.name}</Text>
            <Badge text={item.split_type} variant="default" size="xs" />
          </View>

          {/* Members split */}
          <View style={styles.membersSection}>
            {item.spendMembers?.map((sm) => (
              <View key={sm.id} style={styles.memberRow}>
                <Avatar name={sm.user?.name} size={28} />
                <Text style={styles.memberName}>{sm.user?.name}</Text>
                <Text style={[styles.memberAmount, sm.is_paid && styles.paid]}>
                  {formatCurrency(sm.final_amount)}
                </Text>
                {sm.is_paid ? (
                  <Text style={styles.paidBadge}>✓ Paid</Text>
                ) : sm.user_id === item.paid_by ? (
                  <Text style={styles.selfLabel}>Self</Text>
                ) : null}
              </View>
            ))}
          </View>
        </Card>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 40 },
  loading: { color: StyleConfig.colors.textMuted, textAlign: 'center', marginTop: 100 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  expenseHeader: { alignItems: 'center', marginBottom: 28 },
  expenseTitle: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  date: { color: StyleConfig.colors.textMuted, fontSize: 13 },
  totalAmount: { fontSize: 36, fontWeight: '800', color: StyleConfig.colors.primary },
  totalLabel: { fontSize: 12, color: StyleConfig.colors.textMuted, marginTop: 2, textTransform: 'uppercase' },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 12 },
  itemCard: { marginBottom: 12 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  itemDesc: { fontSize: 16, fontWeight: '600', color: StyleConfig.colors.text, flex: 1 },
  itemAmount: { fontSize: 18, fontWeight: '700', color: StyleConfig.colors.primary },
  paidByRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: StyleConfig.colors.border },
  paidByText: { color: StyleConfig.colors.textSecondary, fontSize: 13, flex: 1 },
  membersSection: { gap: 8 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  memberName: { flex: 1, color: StyleConfig.colors.text, fontSize: 14 },
  memberAmount: { color: StyleConfig.colors.warning, fontSize: 14, fontWeight: '600' },
  paid: { color: StyleConfig.colors.success, textDecorationLine: 'line-through' },
  paidBadge: { color: StyleConfig.colors.success, fontSize: 11, fontWeight: '600' },
  selfLabel: { color: StyleConfig.colors.textMuted, fontSize: 11 },
});

export default ExpenseDetailScreen;
