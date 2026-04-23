/**
 * CreateRoomScreen.js — Create a new room form
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share, Modal } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import useRoomStore from '../store/roomStore';
import useAuthStore from '../store/authStore';

const CreateRoomScreen = ({ navigation }) => {
  const [form, setForm] = useState({ name: '', city: '', area: '', max_members: '', rent_per_person: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const createRoom = useRoomStore((s) => s.createRoom);
  const setHasRooms = useAuthStore((s) => s.setHasRooms);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Room name is required';
    if (!form.city.trim()) errs.city = 'City is required';
    if (!form.area.trim()) errs.area = 'Area is required';
    if (!form.max_members) errs.max_members = 'Max members is required';
    else if (parseInt(form.max_members) < 2) errs.max_members = 'Minimum 2 members';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await createRoom({
      ...form,
      max_members: parseInt(form.max_members),
      rent_per_person: form.rent_per_person ? parseFloat(form.rent_per_person) : null,
    });
    setLoading(false);
    if (result.success) {
      setCreatedRoom(result.room);
      setShowSuccess(true);
      setHasRooms(true);
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `Join my room "${createdRoom.name}" on Room.io! Use code: ${createdRoom.join_code}` });
    } catch (e) { /* cancelled */ }
  };

  const updateField = (key, value) => {
    setForm({ ...form, [key]: value });
    if (errors[key]) setErrors({ ...errors, [key]: null });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create a Room</Text>
          <View style={{ width: 40 }} />
        </View>

        <Input label="Room Name" value={form.name} onChangeText={(v) => updateField('name', v)} placeholder="e.g. Flat 302, The Boys Room" error={errors.name} autoCapitalize="words" />
        <Input label="City" value={form.city} onChangeText={(v) => updateField('city', v)} placeholder="e.g. Hyderabad" error={errors.city} autoCapitalize="words" />
        <Input label="Area / Locality" value={form.area} onChangeText={(v) => updateField('area', v)} placeholder="e.g. Madhapur" error={errors.area} autoCapitalize="words" />
        <Input label="Max Members" value={form.max_members} onChangeText={(v) => updateField('max_members', v)} placeholder="e.g. 4" error={errors.max_members} keyboardType="number-pad" maxLength={2} />
        <Input label="Rent per Person (optional)" value={form.rent_per_person} onChangeText={(v) => updateField('rent_per_person', v)} placeholder="e.g. 5000" keyboardType="numeric" />

        <Button title="Create Room" onPress={handleCreate} loading={loading} style={styles.createBtn} />
      </ScrollView>

      {/* Success Modal */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.successIcon}>🎉</Text>
            <Text style={styles.successTitle}>Room Created!</Text>
            <Text style={styles.roomNameText}>{createdRoom?.name}</Text>
            <View style={styles.codeContainer}>
              <Text style={styles.codeLabel}>Join Code</Text>
              <Text style={styles.codeText}>{createdRoom?.join_code}</Text>
            </View>
            <Button title="Share Code" variant="outlined" onPress={handleShare} style={styles.modalBtn} />
            <Button title="Go to My Room" onPress={() => { setShowSuccess(false); navigation.navigate('Home'); }} style={styles.modalBtn} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, marginBottom: 32 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  createBtn: { width: '100%', marginTop: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modal: { backgroundColor: StyleConfig.colors.surface, borderRadius: StyleConfig.radius.xl, padding: 32, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: StyleConfig.colors.border },
  successIcon: { fontSize: 56, marginBottom: 12 },
  successTitle: { fontSize: 24, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 4 },
  roomNameText: { fontSize: 16, color: StyleConfig.colors.textSecondary, marginBottom: 24 },
  codeContainer: { alignItems: 'center', marginBottom: 24 },
  codeLabel: { fontSize: 12, color: StyleConfig.colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 },
  codeText: { fontSize: 36, fontWeight: '800', color: StyleConfig.colors.primary, letterSpacing: 4 },
  modalBtn: { width: '100%', marginTop: 10 },
});

export default CreateRoomScreen;
