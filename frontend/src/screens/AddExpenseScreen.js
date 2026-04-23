/**
 * AddExpenseScreen.js — Create a new expense (Screen 11)
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import { formatCurrency } from '../utils/formatCurrency';
import { getTodayString } from '../utils/formatDate';
import useRoomStore from '../store/roomStore';
import useExpenseStore from '../store/expenseStore';

const AddExpenseScreen = ({ navigation, route }) => {
  const roomId = route?.params?.roomId;
  const { categories, fetchCategories } = useRoomStore();
  const { newExpenseItems, clearNewExpenseItems, createExpense } = useExpenseStore();

  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [date, setDate] = useState(getTodayString());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (roomId) fetchCategories(roomId);
    return () => clearNewExpenseItems();
  }, [roomId]);

  const totalAmount = newExpenseItems.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert('Error', 'Enter an expense title');
    if (!selectedCategory) return Alert.alert('Error', 'Select a category');
    if (newExpenseItems.length === 0) return Alert.alert('Error', 'Add at least one item');

    setLoading(true);
    const result = await createExpense(roomId, {
      title,
      category_id: selectedCategory,
      date,
      items: newExpenseItems,
    });
    setLoading(false);

    if (result.success) {
      navigation.goBack();
    } else {
      Alert.alert('Error', result.message);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Expense</Text>
          <View style={{ width: 40 }} />
        </View>

        <Input label="Expense Title" value={title} onChangeText={setTitle} placeholder="e.g. Grocery Trip, Dinner" autoCapitalize="words" />

        {/* Category Selection */}
        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Input label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />

        {/* Add Item Button */}
        <Button
          title="+ Add Item"
          variant="outlined"
          onPress={() => navigation.navigate('AddSpendItem', { roomId })}
          style={styles.addItemBtn}
        />

        {/* Items List */}
        {newExpenseItems.map((item, index) => (
          <Card key={index} style={styles.itemCard}>
            <View style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemDesc}>{item.description}</Text>
                <Text style={styles.itemPayer}>Paid by: {item.payer_name}</Text>
              </View>
              <Text style={styles.itemAmount}>{formatCurrency(item.amount)}</Text>
            </View>
          </Card>
        ))}

        {/* Total */}
        {newExpenseItems.length > 0 && (
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
          </View>
        )}
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Button
          title="Save Expense"
          onPress={handleSave}
          loading={loading}
          disabled={newExpenseItems.length === 0}
          style={styles.saveBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 24, paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  label: { color: StyleConfig.colors.textSecondary, fontSize: 13, fontWeight: '500', marginBottom: 8 },
  categoryScroll: { marginBottom: 16 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: StyleConfig.colors.surface, borderWidth: 1, borderColor: StyleConfig.colors.border, marginRight: 8 },
  categoryActive: { backgroundColor: StyleConfig.colors.primary, borderColor: StyleConfig.colors.primary },
  categoryText: { color: StyleConfig.colors.textSecondary, fontSize: 13 },
  categoryTextActive: { color: '#fff' },
  addItemBtn: { marginBottom: 16 },
  itemCard: { marginBottom: 8, padding: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  itemDesc: { color: StyleConfig.colors.text, fontSize: 14, fontWeight: '500' },
  itemPayer: { color: StyleConfig.colors.textMuted, fontSize: 12, marginTop: 2 },
  itemAmount: { color: StyleConfig.colors.primary, fontSize: 16, fontWeight: '700' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, borderTopWidth: 1, borderTopColor: StyleConfig.colors.border, marginTop: 8 },
  totalLabel: { fontSize: 16, fontWeight: '600', color: StyleConfig.colors.textSecondary },
  totalAmount: { fontSize: 22, fontWeight: '700', color: StyleConfig.colors.primary },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: StyleConfig.colors.border, backgroundColor: StyleConfig.colors.bg },
  saveBtn: { width: '100%' },
});

export default AddExpenseScreen;
