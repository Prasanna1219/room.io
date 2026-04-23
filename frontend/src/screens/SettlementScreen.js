/**
 * SettlementScreen.js — Net settlement between members (Screen 14)
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';

const SettlementScreen = ({ navigation, route }) => {
  const roomId = route?.params?.roomId;
  const { settlements, fetchSettlements } = useRoomStore();
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (roomId) fetchSettlements(roomId);
  }, [roomId]);

  const mySettlements = settlements.filter(
    (s) => s.from === userId || s.to === userId
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settlement</Text>
        <View style={{ width: 40 }} />
      </View>

      {mySettlements.length === 0 ? (
        <EmptyState icon="✅" title="All settled up!" message="You have no pending dues with anyone" />
      ) : (
        mySettlements.map((s, index) => {
          const iOwe = s.from === userId;
          const otherName = iOwe ? s.toName : s.fromName;

          return (
            <Card key={index} style={styles.settlementCard}>
              <View style={styles.cardHeader}>
                <Avatar name={otherName} size={44} />
                <View style={styles.cardInfo}>
                  <Text style={styles.memberName}>{otherName}</Text>
                  <Text style={[styles.status, iOwe ? styles.oweText : styles.owedText]}>
                    {iOwe ? `You owe` : `Owes you`}
                  </Text>
                </View>
                <Text style={[styles.amount, iOwe ? styles.oweAmount : styles.owedAmount]}>
                  {formatCurrency(s.amount)}
                </Text>
              </View>
            </Card>
          );
        })
      )}

      {/* All settlements (not just mine) */}
      {settlements.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>All Settlements</Text>
          {settlements.map((s, index) => (
            <View key={`all-${index}`} style={styles.allRow}>
              <Text style={styles.allText}>
                {s.fromName} → {s.toName}
              </Text>
              <Text style={styles.allAmount}>{formatCurrency(s.amount)}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  settlementCard: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardInfo: { flex: 1 },
  memberName: { fontSize: 16, fontWeight: '600', color: StyleConfig.colors.text },
  status: { fontSize: 13, marginTop: 2 },
  oweText: { color: StyleConfig.colors.danger },
  owedText: { color: StyleConfig.colors.success },
  amount: { fontSize: 20, fontWeight: '700' },
  oweAmount: { color: StyleConfig.colors.danger },
  owedAmount: { color: StyleConfig.colors.success },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginTop: 28, marginBottom: 12 },
  allRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: StyleConfig.colors.border },
  allText: { color: StyleConfig.colors.textSecondary, fontSize: 14 },
  allAmount: { color: StyleConfig.colors.primary, fontSize: 14, fontWeight: '600' },
});

export default SettlementScreen;
