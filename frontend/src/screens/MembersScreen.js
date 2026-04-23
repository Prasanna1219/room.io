/**
 * MembersScreen.js — Members Tab (Screen 15)
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, Modal } from 'react-native';
import StyleConfig from '../styles/config';
import MemberCard from '../components/MemberCard';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import useRoomStore from '../store/roomStore';

const MembersScreen = ({ navigation }) => {
  const { currentRoom, members, fetchMembers, approveJoinRequest, rejectJoinRequest, removeMember, updatePermissions } = useRoomStore();
  const [selectedMember, setSelectedMember] = useState(null);
  const [showSheet, setShowSheet] = useState(false);
  const roomId = currentRoom?.id;
  const isAdmin = currentRoom?.user_role === 'admin';

  useEffect(() => {
    if (roomId) fetchMembers(roomId);
  }, [roomId]);

  const handleMemberPress = (member) => {
    if (!isAdmin || member.role === 'admin') return;
    setSelectedMember(member);
    setShowSheet(true);
  };

  const handlePermToggle = async (field, value) => {
    if (!selectedMember) return;
    await updatePermissions(roomId, selectedMember.id, { [field]: value });
    setSelectedMember({ ...selectedMember, [field]: value });
  };

  const handleRemove = () => {
    Alert.alert('Remove Member', `Are you sure you want to remove ${selectedMember.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          await removeMember(roomId, selectedMember.id);
          setShowSheet(false);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Members</Text>

        {/* Active Members */}
        <Text style={styles.sectionLabel}>Active Members ({members.active?.length || 0})</Text>
        {members.active?.map((m) => (
          <MemberCard key={m.id} member={m} onPress={() => handleMemberPress(m)} />
        ))}

        {/* Pending Requests (Admin only) */}
        {isAdmin && members.pending?.length > 0 && (
          <>
            <Text style={[styles.sectionLabel, { marginTop: 24 }]}>
              Pending Requests ({members.pending.length})
            </Text>
            {members.pending.map((m) => (
              <View key={m.id} style={styles.pendingCard}>
                <Avatar name={m.name} size={40} />
                <View style={styles.pendingInfo}>
                  <Text style={styles.pendingName}>{m.name}</Text>
                  <Text style={styles.pendingEmail}>{m.email}</Text>
                </View>
                <View style={styles.pendingActions}>
                  <TouchableOpacity style={styles.approveBtn} onPress={() => approveJoinRequest(roomId, m.id)}>
                    <Text style={styles.approveBtnText}>✓</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.rejectBtn} onPress={() => rejectJoinRequest(roomId, m.id)}>
                    <Text style={styles.rejectBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* Permission Edit Modal */}
      <Modal visible={showSheet} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} onPress={() => setShowSheet(false)} activeOpacity={1}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>{selectedMember?.name}</Text>

            <View style={styles.permRow}>
              <Text style={styles.permLabel}>Can Add Expenses</Text>
              <Switch
                value={selectedMember?.can_add_spends}
                onValueChange={(v) => handlePermToggle('can_add_spends', v)}
                trackColor={{ true: StyleConfig.colors.primary }}
              />
            </View>
            <View style={styles.permRow}>
              <Text style={styles.permLabel}>Can Create Categories</Text>
              <Switch
                value={selectedMember?.can_create_category}
                onValueChange={(v) => handlePermToggle('can_create_category', v)}
                trackColor={{ true: StyleConfig.colors.primary }}
              />
            </View>
            <View style={styles.permRow}>
              <Text style={styles.permLabel}>Can View All Expenses</Text>
              <Switch
                value={selectedMember?.can_view_all_spends}
                onValueChange={(v) => handlePermToggle('can_view_all_spends', v)}
                trackColor={{ true: StyleConfig.colors.primary }}
              />
            </View>

            <Button title="Remove Member" variant="danger" onPress={handleRemove} style={styles.removeBtn} />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 54, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: StyleConfig.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  pendingCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: StyleConfig.colors.card, borderRadius: StyleConfig.radius.lg, padding: 14, borderWidth: 1, borderColor: StyleConfig.colors.border, marginBottom: 8, gap: 12 },
  pendingInfo: { flex: 1 },
  pendingName: { color: StyleConfig.colors.text, fontSize: 15, fontWeight: '600' },
  pendingEmail: { color: StyleConfig.colors.textMuted, fontSize: 12 },
  pendingActions: { flexDirection: 'row', gap: 8 },
  approveBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0, 184, 148, 0.2)', justifyContent: 'center', alignItems: 'center' },
  approveBtnText: { color: StyleConfig.colors.success, fontSize: 18, fontWeight: '700' },
  rejectBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255, 107, 107, 0.2)', justifyContent: 'center', alignItems: 'center' },
  rejectBtnText: { color: StyleConfig.colors.danger, fontSize: 18, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: StyleConfig.colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: StyleConfig.colors.border, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 24 },
  permRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: StyleConfig.colors.border },
  permLabel: { color: StyleConfig.colors.text, fontSize: 15 },
  removeBtn: { marginTop: 24 },
});

export default MembersScreen;
