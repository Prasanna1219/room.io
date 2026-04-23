/**
 * RoomSettingsScreen.js — Room Settings (Screen 18, Admin only)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import useRoomStore from '../store/roomStore';

const RoomSettingsScreen = ({ navigation, route }) => {
  const { currentRoom, updateRoom, regenerateCode, deleteRoom } = useRoomStore();
  const [form, setForm] = useState({
    name: currentRoom?.name || '',
    city: currentRoom?.city || '',
    area: currentRoom?.area || '',
    max_members: currentRoom?.max_members?.toString() || '',
    rent_per_person: currentRoom?.rent_per_person?.toString() || '',
  });
  const [loading, setLoading] = useState(false);
  const roomId = currentRoom?.id;

  const handleSave = async () => {
    setLoading(true);
    const result = await updateRoom(roomId, { ...form, max_members: parseInt(form.max_members), rent_per_person: form.rent_per_person ? parseFloat(form.rent_per_person) : null });
    setLoading(false);
    if (result.success) Alert.alert('Success', 'Room updated');
    else Alert.alert('Error', result.message);
  };

  const handleRegenerate = async () => {
    Alert.alert('Regenerate Code', 'The old code will stop working. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Regenerate', onPress: async () => {
          const result = await regenerateCode(roomId);
          if (result.success) Alert.alert('New Code', result.join_code);
        },
      },
    ]);
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `Join "${currentRoom?.name}" on Room.io! Code: ${currentRoom?.join_code}` });
    } catch (e) { /* cancelled */ }
  };

  const handleDelete = () => {
    Alert.alert('Delete Room', 'This will permanently delete the room and ALL data. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete Forever', style: 'destructive', onPress: async () => {
          const result = await deleteRoom(roomId);
          if (result.success) navigation.navigate('Home');
          else Alert.alert('Error', result.message);
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Room Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Edit Room Info */}
      <Text style={styles.sectionTitle}>Room Info</Text>
      <Input label="Room Name" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
      <Input label="City" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} />
      <Input label="Area" value={form.area} onChangeText={(v) => setForm({ ...form, area: v })} />
      <Input label="Max Members" value={form.max_members} onChangeText={(v) => setForm({ ...form, max_members: v })} keyboardType="number-pad" />
      <Input label="Rent per Person" value={form.rent_per_person} onChangeText={(v) => setForm({ ...form, rent_per_person: v })} keyboardType="numeric" />
      <Button title="Save Changes" onPress={handleSave} loading={loading} style={styles.btn} />

      {/* Join Code */}
      <Text style={[styles.sectionTitle, { marginTop: 28 }]}>Join Code</Text>
      <View style={styles.codeBox}>
        <Text style={styles.codeValue}>{currentRoom?.join_code}</Text>
      </View>
      <View style={styles.codeActions}>
        <Button title="Regenerate" variant="outlined" onPress={handleRegenerate} style={{ flex: 1 }} size="sm" />
        <Button title="Share" onPress={handleShare} style={{ flex: 1 }} size="sm" />
      </View>

      {/* Danger Zone */}
      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>⚠️ Danger Zone</Text>
        <Text style={styles.dangerDesc}>Deleting the room will permanently remove all data including expenses, members, and categories.</Text>
        <Button title="Delete Room" variant="danger" onPress={handleDelete} style={styles.btn} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 24, paddingTop: 50, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 12 },
  btn: { width: '100%', marginTop: 4 },
  codeBox: { alignItems: 'center', padding: 20, backgroundColor: StyleConfig.colors.card, borderRadius: StyleConfig.radius.lg, borderWidth: 1, borderColor: StyleConfig.colors.border, marginBottom: 12 },
  codeValue: { fontSize: 32, fontWeight: '800', color: StyleConfig.colors.primary, letterSpacing: 6 },
  codeActions: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  dangerZone: { marginTop: 32, padding: 20, backgroundColor: 'rgba(255, 107, 107, 0.05)', borderRadius: StyleConfig.radius.lg, borderWidth: 1, borderColor: 'rgba(255, 107, 107, 0.2)' },
  dangerTitle: { fontSize: 16, fontWeight: '600', color: StyleConfig.colors.danger, marginBottom: 8 },
  dangerDesc: { fontSize: 13, color: StyleConfig.colors.textSecondary, lineHeight: 19, marginBottom: 16 },
});

export default RoomSettingsScreen;
