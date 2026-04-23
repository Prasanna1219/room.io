/**
 * AddSpendItemScreen.js — Add a spend item to an expense (Screen 12)
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import { calculateEqualSplit, validateCustomSplit, validatePercentageSplit } from '../utils/calculateSplit';
import { formatCurrency } from '../utils/formatCurrency';
import useRoomStore from '../store/roomStore';
import useExpenseStore from '../store/expenseStore';
import useAuthStore from '../store/authStore';

const SPLIT_TYPES = ['equal', 'custom', 'percentage'];

const AddSpendItemScreen = ({ navigation, route }) => {
  const roomId = route?.params?.roomId;
  const { members, fetchMembers } = useRoomStore();
  const addNewExpenseItem = useExpenseStore((s) => s.addNewExpenseItem);
  const currentUser = useAuthStore((s) => s.user);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(null);
  const [includedMembers, setIncludedMembers] = useState([]);
  const [splitType, setSplitType] = useState('equal');
  const [customAmounts, setCustomAmounts] = useState({});
  const [percentages, setPercentages] = useState({});

  useEffect(() => {
    if (roomId) fetchMembers(roomId);
  }, [roomId]);

  useEffect(() => {
    if (members.active?.length > 0) {
      setPaidBy(currentUser?.id);
      setIncludedMembers(members.active.map((m) => m.id));
    }
  }, [members.active]);

  const activeMembers = members.active || [];

  const toggleInclude = (userId) => {
    setIncludedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleAdd = () => {
    if (!description.trim()) return Alert.alert('Error', 'Enter a description');
    if (!amount || parseFloat(amount) <= 0) return Alert.alert('Error', 'Enter a valid amount');
    if (!paidBy) return Alert.alert('Error', 'Select who paid');
    if (includedMembers.length === 0) return Alert.alert('Error', 'Select at least one member');

    let memberData;
    if (splitType === 'equal') {
      memberData = includedMembers.map((id) => ({ user_id: id }));
    } else if (splitType === 'custom') {
      const amounts = includedMembers.map((id) => parseFloat(customAmounts[id] || 0));
      if (!validateCustomSplit(amounts, parseFloat(amount))) {
        return Alert.alert('Error', 'Custom amounts must equal the total');
      }
      memberData = includedMembers.map((id) => ({ user_id: id, custom_amount: parseFloat(customAmounts[id]) }));
    } else {
      const pcts = includedMembers.map((id) => parseFloat(percentages[id] || 0));
      if (!validatePercentageSplit(pcts)) {
        return Alert.alert('Error', 'Percentages must equal 100%');
      }
      memberData = includedMembers.map((id) => ({ user_id: id, percentage: parseFloat(percentages[id]) }));
    }

    const payerMember = activeMembers.find((m) => m.id === paidBy);
    addNewExpenseItem({
      description,
      amount: parseFloat(amount),
      paid_by: paidBy,
      payer_name: payerMember?.name || 'Unknown',
      split_type: splitType,
      members: memberData,
    });

    navigation.goBack();
  };

  const perPerson = splitType === 'equal' && amount && includedMembers.length > 0
    ? calculateEqualSplit(amount, includedMembers.length) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Item</Text>
        <View style={{ width: 40 }} />
      </View>

      <Input label="Description" value={description} onChangeText={setDescription} placeholder="e.g. Rice, Drinks, Electricity bill" autoCapitalize="words" />
      <Input label="Amount (₹)" value={amount} onChangeText={setAmount} placeholder="0" keyboardType="numeric" inputStyle={styles.amountInput} />

      {/* Who Paid */}
      <Text style={styles.sectionLabel}>Who Paid?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.avatarScroll}>
        {activeMembers.map((m) => (
          <TouchableOpacity key={m.id} style={styles.avatarItem} onPress={() => setPaidBy(m.id)}>
            <Avatar name={m.name} size={48} selected={paidBy === m.id} />
            <Text style={[styles.avatarName, paidBy === m.id && styles.avatarNameActive]} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Who's Included */}
      <Text style={styles.sectionLabel}>Who's Included?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.avatarScroll}>
        {activeMembers.map((m) => (
          <TouchableOpacity key={m.id} style={styles.avatarItem} onPress={() => toggleInclude(m.id)}>
            <Avatar name={m.name} size={48} selected={includedMembers.includes(m.id)} />
            <Text style={[styles.avatarName, includedMembers.includes(m.id) && styles.avatarNameActive]} numberOfLines={1}>{m.name.split(' ')[0]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Split Type */}
      <Text style={styles.sectionLabel}>Split Type</Text>
      <View style={styles.splitRow}>
        {SPLIT_TYPES.map((type) => (
          <TouchableOpacity key={type} style={[styles.splitBtn, splitType === type && styles.splitBtnActive]} onPress={() => setSplitType(type)}>
            <Text style={[styles.splitText, splitType === type && styles.splitTextActive]}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Equal split info */}
      {splitType === 'equal' && perPerson > 0 && (
        <Text style={styles.splitInfo}>{formatCurrency(perPerson)} per person</Text>
      )}

      {/* Custom split inputs */}
      {splitType === 'custom' && includedMembers.map((id) => {
        const m = activeMembers.find((am) => am.id === id);
        return (
          <View key={id} style={styles.splitInputRow}>
            <Text style={styles.splitMemberName}>{m?.name}</Text>
            <Input
              value={customAmounts[id]?.toString() || ''}
              onChangeText={(v) => setCustomAmounts({ ...customAmounts, [id]: v })}
              placeholder="₹0"
              keyboardType="numeric"
              style={styles.splitInput}
            />
          </View>
        );
      })}

      {/* Percentage split inputs */}
      {splitType === 'percentage' && includedMembers.map((id) => {
        const m = activeMembers.find((am) => am.id === id);
        return (
          <View key={id} style={styles.splitInputRow}>
            <Text style={styles.splitMemberName}>{m?.name}</Text>
            <Input
              value={percentages[id]?.toString() || ''}
              onChangeText={(v) => setPercentages({ ...percentages, [id]: v })}
              placeholder="0%"
              keyboardType="numeric"
              style={styles.splitInput}
            />
          </View>
        );
      })}

      <Button title="Add Item" onPress={handleAdd} style={styles.addBtn} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  amountInput: { fontSize: 28, fontWeight: '700', textAlign: 'center' },
  sectionLabel: { color: StyleConfig.colors.textSecondary, fontSize: 13, fontWeight: '500', marginBottom: 10, marginTop: 8 },
  avatarScroll: { marginBottom: 8 },
  avatarItem: { alignItems: 'center', marginRight: 16, width: 60 },
  avatarName: { fontSize: 11, color: StyleConfig.colors.textMuted, marginTop: 4, textAlign: 'center' },
  avatarNameActive: { color: StyleConfig.colors.primary, fontWeight: '600' },
  splitRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  splitBtn: { flex: 1, paddingVertical: 10, borderRadius: StyleConfig.radius.md, backgroundColor: StyleConfig.colors.surface, borderWidth: 1, borderColor: StyleConfig.colors.border, alignItems: 'center' },
  splitBtnActive: { backgroundColor: StyleConfig.colors.primary, borderColor: StyleConfig.colors.primary },
  splitText: { color: StyleConfig.colors.textSecondary, fontSize: 13, fontWeight: '500' },
  splitTextActive: { color: '#fff' },
  splitInfo: { color: StyleConfig.colors.success, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  splitInputRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  splitMemberName: { flex: 1, color: StyleConfig.colors.text, fontSize: 14 },
  splitInput: { flex: 1, marginBottom: 0 },
  addBtn: { width: '100%', marginTop: 16 },
});

export default AddSpendItemScreen;
