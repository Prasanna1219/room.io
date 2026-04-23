/**
 * ProfileScreen.js — User profile and settings (Screen 17)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import useAuthStore from '../store/authStore';
import useRoomStore from '../store/roomStore';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateProfile, changePassword } = useAuthStore();
  const { rooms } = useRoomStore();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async () => {
    setLoading(true);
    const result = await updateProfile({ name: editName, phone: editPhone });
    setLoading(false);
    if (result.success) {
      setShowEditProfile(false);
      Alert.alert('Success', 'Profile updated');
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleChangePassword = async () => {
    setLoading(true);
    const result = await changePassword(passwordForm);
    setLoading(false);
    if (result.success) {
      setShowChangePassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      Alert.alert('Success', 'Password changed');
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout?')) {
        logout();
      }
    } else {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => logout() },
      ]);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <Avatar name={user?.name} size={80} />
        <Text style={styles.profileName}>{user?.name}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
        <Text style={styles.profilePhone}>📱 {user?.phone}</Text>
        {user?.is_super_admin && <Badge text="Super Admin" variant="admin" />}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionItem} onPress={() => setShowEditProfile(!showEditProfile)}>
          <Text style={styles.actionIcon}>✏️</Text>
          <Text style={styles.actionText}>Edit Profile</Text>
          <Text style={styles.actionArrow}>{showEditProfile ? '▼' : '→'}</Text>
        </TouchableOpacity>

        {showEditProfile && (
          <View style={styles.editSection}>
            <Input label="Name" value={editName} onChangeText={setEditName} autoCapitalize="words" />
            <Input label="Phone" value={editPhone} onChangeText={setEditPhone} keyboardType="phone-pad" />
            <Button title="Save" onPress={handleSaveProfile} loading={loading} size="sm" />
          </View>
        )}

        <TouchableOpacity style={styles.actionItem} onPress={() => setShowChangePassword(!showChangePassword)}>
          <Text style={styles.actionIcon}>🔒</Text>
          <Text style={styles.actionText}>Change Password</Text>
          <Text style={styles.actionArrow}>{showChangePassword ? '▼' : '→'}</Text>
        </TouchableOpacity>

        {showChangePassword && (
          <View style={styles.editSection}>
            <Input label="Current Password" value={passwordForm.currentPassword} onChangeText={(v) => setPasswordForm({ ...passwordForm, currentPassword: v })} secureTextEntry />
            <Input label="New Password" value={passwordForm.newPassword} onChangeText={(v) => setPasswordForm({ ...passwordForm, newPassword: v })} secureTextEntry />
            <Input label="Confirm New Password" value={passwordForm.confirmNewPassword} onChangeText={(v) => setPasswordForm({ ...passwordForm, confirmNewPassword: v })} secureTextEntry />
            <Button title="Change Password" onPress={handleChangePassword} loading={loading} size="sm" />
          </View>
        )}

        {user?.is_super_admin && (
          <TouchableOpacity style={styles.actionItem} onPress={() => navigation.navigate('StyleEditor')}>
            <Text style={styles.actionIcon}>🎨</Text>
            <Text style={styles.actionText}>Style Editor</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* My Rooms */}
      {rooms.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>My Rooms</Text>
          {rooms.map((room) => (
            <Card key={room.id} style={styles.roomItem}>
              <View style={styles.roomRow}>
                <Text style={styles.roomName}>{room.name}</Text>
                <Badge text={room.role === 'admin' ? 'Admin' : 'Member'} variant={room.role === 'admin' ? 'admin' : 'member'} />
              </View>
            </Card>
          ))}
        </>
      )}

      <Button title="Logout" variant="danger" onPress={handleLogout} style={styles.logoutBtn} />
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
  profileCard: { alignItems: 'center', padding: 28, backgroundColor: StyleConfig.colors.card, borderRadius: StyleConfig.radius.xl, borderWidth: 1, borderColor: StyleConfig.colors.border, marginBottom: 24 },
  profileName: { fontSize: 22, fontWeight: '700', color: StyleConfig.colors.text, marginTop: 12 },
  profileEmail: { color: StyleConfig.colors.textSecondary, fontSize: 14, marginTop: 4 },
  profilePhone: { color: StyleConfig.colors.textMuted, fontSize: 13, marginTop: 4, marginBottom: 8 },
  actions: { marginBottom: 24 },
  actionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: StyleConfig.colors.border, gap: 12 },
  actionIcon: { fontSize: 18 },
  actionText: { flex: 1, color: StyleConfig.colors.text, fontSize: 15 },
  actionArrow: { color: StyleConfig.colors.textMuted, fontSize: 14 },
  editSection: { padding: 16, backgroundColor: StyleConfig.colors.surface, borderRadius: StyleConfig.radius.md, marginBottom: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 12 },
  roomItem: { marginBottom: 8, padding: 14 },
  roomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roomName: { color: StyleConfig.colors.text, fontSize: 15, fontWeight: '500' },
  logoutBtn: { marginTop: 24 },
});

export default ProfileScreen;
