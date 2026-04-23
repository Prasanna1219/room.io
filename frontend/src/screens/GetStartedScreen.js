/**
 * GetStartedScreen.js — First-time user choice: Create or Join room
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import StyleConfig from '../styles/config';
import Card from '../components/Card';

const GetStartedScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Get Started</Text>
        <Text style={styles.subtitle}>What do you want to do?</Text>
      </View>

      <View style={styles.cards}>
        <Card onPress={() => navigation.navigate('CreateRoom')} style={styles.card}>
          <View style={styles.cardContent}>
            <View style={styles.cardIcon}>
              <Text style={styles.icon}>🏠</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Create a Room</Text>
              <Text style={styles.cardSubtitle}>Set up your room and invite roommates</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </View>
        </Card>

        <Card onPress={() => navigation.navigate('JoinRoom')} style={styles.card}>
          <View style={styles.cardContent}>
            <View style={[styles.cardIcon, { backgroundColor: 'rgba(0, 206, 201, 0.15)' }]}>
              <Text style={styles.icon}>🔑</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Join a Room</Text>
              <Text style={styles.cardSubtitle}>Enter a code to join your room</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </View>
        </Card>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg, paddingHorizontal: 24, paddingTop: 80 },
  header: { marginBottom: 40 },
  title: { fontSize: 32, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 8 },
  subtitle: { fontSize: 16, color: StyleConfig.colors.textSecondary },
  cards: { gap: 16 },
  card: { padding: 0 },
  cardContent: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 16 },
  cardIcon: { width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(108, 92, 231, 0.15)', justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 26 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: StyleConfig.colors.textSecondary },
  arrow: { fontSize: 20, color: StyleConfig.colors.textMuted },
});

export default GetStartedScreen;
