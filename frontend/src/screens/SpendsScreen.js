/**
 * SpendsScreen.js — Spends Tab (Screen 10)
 */

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import StyleConfig from '../styles/config';
import FilterChip from '../components/FilterChip';
import ExpenseCard from '../components/ExpenseCard';
import FloatingActionButton from '../components/FloatingActionButton';
import EmptyState from '../components/EmptyState';
import useExpenseStore from '../store/expenseStore';
import useRoomStore from '../store/roomStore';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'my_spends', label: 'My Spends' },
  { key: 'i_paid', label: 'I Paid' },
  { key: 'i_owe', label: 'I Owe' },
];

const SpendsScreen = ({ navigation }) => {
  const currentRoom = useRoomStore((s) => s.currentRoom);
  const { expenses, isLoading, fetchExpenses, filter, setFilter } = useExpenseStore();
  const roomId = currentRoom?.id;

  useEffect(() => {
    if (roomId) fetchExpenses(roomId, filter !== 'all' ? { filter } : {});
  }, [roomId, filter]);

  const onRefresh = useCallback(() => {
    if (roomId) fetchExpenses(roomId, filter !== 'all' ? { filter } : {});
  }, [roomId, filter]);

  const handleFilterChange = (key) => {
    setFilter(key);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Spends</Text>
      </View>

      <FilterChip
        filters={FILTERS}
        activeFilter={filter}
        onSelect={handleFilterChange}
      />

      <FlatList
        data={expenses}
        renderItem={({ item }) => (
          <ExpenseCard
            expense={item}
            onPress={() => navigation.navigate('ExpenseDetail', { roomId, expenseId: item.id })}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={StyleConfig.colors.primary} />}
        ListEmptyComponent={!isLoading && <EmptyState icon="💰" title="No expenses found" message="Try a different filter or add a new expense" />}
      />

      <FloatingActionButton onPress={() => navigation.navigate('AddExpense', { roomId })} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  header: { paddingHorizontal: 24, paddingTop: 54, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text },
  list: { paddingHorizontal: 20, paddingBottom: 80 },
});

export default SpendsScreen;
