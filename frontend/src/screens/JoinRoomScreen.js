/**
 * JoinRoomScreen.js — Join a room with a code
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import useRoomStore from '../store/roomStore';

const JoinRoomScreen = ({ navigation }) => {
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const joinRoom = useRoomStore((s) => s.joinRoom);

  const handleJoin = async () => {
    if (!joinCode.trim()) {
      Alert.alert('Error', 'Please enter a join code');
      return;
    }
    setLoading(true);
    const result = await joinRoom({ join_code: joinCode.toUpperCase() });
    setLoading(false);
    if (result.success) {
      Alert.alert('Request Sent! 🎉', result.message || 'Waiting for admin approval.', [
        { text: 'OK', onPress: () => navigation.navigate('Home') },
      ]);
    } else {
      Alert.alert('Error', result.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Join a Room</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔑</Text>
        </View>
        <Text style={styles.instruction}>Enter the room code shared by your roommate</Text>

        <Input
          value={joinCode}
          onChangeText={(v) => setJoinCode(v.toUpperCase())}
          placeholder="Enter room code"
          autoCapitalize="characters"
          maxLength={10}
          inputStyle={styles.codeInput}
          style={styles.inputContainer}
        />

        <Button title="Join Room" onPress={handleJoin} loading={loading} style={styles.joinBtn} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg, paddingHorizontal: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, marginBottom: 40 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  content: { alignItems: 'center', paddingTop: 40 },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(108, 92, 231, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  icon: { fontSize: 36 },
  instruction: { fontSize: 15, color: StyleConfig.colors.textSecondary, textAlign: 'center', marginBottom: 32, paddingHorizontal: 20 },
  inputContainer: { width: '100%' },
  codeInput: { fontSize: 24, fontWeight: '700', textAlign: 'center', letterSpacing: 6, paddingVertical: 18 },
  joinBtn: { width: '100%', marginTop: 8 },
});

export default JoinRoomScreen;
