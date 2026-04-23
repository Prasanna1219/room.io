/**
 * WelcomeScreen.js — Welcome screen with Register/Login options
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';
import Button from '../components/Button';

const WelcomeScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.appName}>Room.io</Text>
      </View>

      <View style={styles.middle}>
        <View style={styles.illustrationContainer}>
          <Text style={styles.illustration}>🏘️</Text>
          <View style={styles.peopleRow}>
            <Text style={styles.person}>👨‍💻</Text>
            <Text style={styles.person}>👩‍💼</Text>
            <Text style={styles.person}>🧑‍🎓</Text>
            <Text style={styles.person}>👨‍🍳</Text>
          </View>
        </View>
        <Text style={styles.title}>Share your room,{'\n'}simplify your life</Text>
        <Text style={styles.subtitle}>
          Split expenses, track dues, and manage your room together with your
          roommates. Fast, simple, and free.
        </Text>
      </View>

      <View style={styles.bottom}>
        <Button
          title="Create Account"
          onPress={() => navigation.navigate('Register')}
          style={styles.registerBtn}
        />
        <Button
          title="Login"
          variant="outlined"
          onPress={() => navigation.navigate('Login')}
          style={styles.loginBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: StyleConfig.colors.bg,
    paddingHorizontal: 24,
  },
  top: {
    paddingTop: 60,
    alignItems: 'center',
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: StyleConfig.colors.primary,
    letterSpacing: -0.5,
  },
  middle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  illustration: {
    fontSize: 80,
    marginBottom: 12,
  },
  peopleRow: {
    flexDirection: 'row',
    gap: 12,
  },
  person: {
    fontSize: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: StyleConfig.colors.text,
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: StyleConfig.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  bottom: {
    paddingBottom: 40,
    gap: 12,
  },
  registerBtn: {
    width: '100%',
  },
  loginBtn: {
    width: '100%',
  },
});

export default WelcomeScreen;
