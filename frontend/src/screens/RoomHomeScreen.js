/**
 * RoomHomeScreen.js — Inside Room Home Tab (Screen 9)
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import StyleConfig from '../styles/config';
import MetricCard from '../components/MetricCard';
import ExpenseCard from '../components/ExpenseCard';
import FloatingActionButton from '../components/FloatingActionButton';
import EmptyState from '../components/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';
import useRoomStore from '../store/roomStore';
import useExpenseStore from '../store/expenseStore';
import useNotificationStore from '../store/notificationStore';

const RoomHomeScreen = ({ navigation, route }) => {
  const { currentRoom, fetchRoomById, fetchCategories } = useRoomStore();
  const { expenses, fetchExpenses } = useExpenseStore();
  const { fetchNotifications } = useNotificationStore();
  const [refreshing, setRefreshing] = useState(false);

  const roomId = route?.params?.roomId || currentRoom?.id;

  useEffect(() => {
    if (roomId) {
      fetchRoomById(roomId);
      fetchExpenses(roomId);
      fetchCategories(roomId);
      fetchNotifications();
    }
  }, [roomId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchRoomById(roomId), fetchExpenses(roomId), fetchNotifications()]);
    setRefreshing(false);
  };

  // Calculate stats
  const now = new Date();
  const thisMonthExpenses = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalThisMonth = thisMonthExpenses.reduce((sum, e) => sum + (e.total_amount || 0), 0);
  const totalDues = expenses.reduce((sum, e) => sum + (e.user_share || 0), 0);
  const recentExpenses = expenses.slice(0, 5);

  const handleCopyCode = () => {
    // In a real app, use Clipboard API
    alert(`Join Code: ${currentRoom?.join_code}`);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={StyleConfig.colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.roomName}>{currentRoom?.name || 'My Room'}</Text>
            <Text style={styles.location}>📍 {currentRoom?.area}, {currentRoom?.city}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Settlement', { roomId })} style={styles.settlementBtn}>
            <Text style={styles.settlementIcon}>💳</Text>
          </TouchableOpacity>
        </View>

        {/* Join Code (Admin only) */}
        {currentRoom?.user_role === 'admin' && currentRoom?.join_code && (
          <TouchableOpacity style={styles.codeBar} onPress={handleCopyCode}>
            <Text style={styles.codeLabel}>Join Code</Text>
            <Text style={styles.codeValue}>{currentRoom.join_code}</Text>
            <Text style={styles.copyIcon}>📋</Text>
          </TouchableOpacity>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <MetricCard
            title="This Month"
            value={formatCurrency(totalThisMonth)}
            icon="📊"
            color={StyleConfig.colors.primary}
          />
          <View style={{ width: 12 }} />
          <MetricCard
            title="Your Dues"
            value={formatCurrency(totalDues)}
            icon="💸"
            color={totalDues > 0 ? StyleConfig.colors.danger : StyleConfig.colors.success}
          />
        </View>

        {/* Recent Expenses */}
        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        {recentExpenses.length === 0 ? (
          <EmptyState
            icon="💰"
            title="No expenses yet"
            message="Add your first expense to start tracking"
          />
        ) : (
          recentExpenses.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onPress={() => navigation.navigate('ExpenseDetail', { roomId, expenseId: expense.id })}
            />
          ))
        )}
      </ScrollView>

      <FloatingActionButton
        onPress={() => navigation.navigate('AddExpense', { roomId })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 54, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  roomName: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text },
  location: { fontSize: 13, color: StyleConfig.colors.textSecondary, marginTop: 2 },
  settlementBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: StyleConfig.colors.surface, justifyContent: 'center', alignItems: 'center' },
  settlementIcon: { fontSize: 20 },
  codeBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(108, 92, 231, 0.1)', borderRadius: StyleConfig.radius.md, padding: 12, marginBottom: 16, gap: 8 },
  codeLabel: { fontSize: 12, color: StyleConfig.colors.textMuted, textTransform: 'uppercase' },
  codeValue: { fontSize: 18, fontWeight: '700', color: StyleConfig.colors.primary, letterSpacing: 3, flex: 1 },
  copyIcon: { fontSize: 16 },
  statsRow: { flexDirection: 'row', marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 12 },
});

export default RoomHomeScreen;
