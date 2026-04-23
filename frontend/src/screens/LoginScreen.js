/**
 * LoginScreen.js — User login
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import useAuthStore from '../store/authStore';

const LoginScreen = ({ navigation }) => {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);

  const validate = () => {
    const errs = {};
    if (!emailOrPhone.trim()) errs.emailOrPhone = 'Email or phone is required';
    if (!password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await login({ emailOrPhone, password });
    setLoading(false);
    if (!result.success) {
      Alert.alert('Login Failed', result.message);
    }
    // On success, authStore sets isAuthenticated → auto-navigates
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.appName}>Room.io</Text>
        <View style={{ width: 40 }} />
      </View>

      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to your account</Text>

      <View style={styles.form}>
        <Input
          label="Email or Phone Number"
          value={emailOrPhone}
          onChangeText={(v) => { setEmailOrPhone(v); if (errors.emailOrPhone) setErrors({...errors, emailOrPhone: null}); }}
          placeholder="Enter email or phone"
          error={errors.emailOrPhone}
          keyboardType="email-address"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={(v) => { setPassword(v); if (errors.password) setErrors({...errors, password: null}); }}
          placeholder="Enter your password"
          error={errors.password}
          secureTextEntry
        />
        <TouchableOpacity style={styles.forgotContainer}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      <Button title="Login" onPress={handleLogin} loading={loading} style={styles.loginBtn} />

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkContainer}>
        <Text style={styles.linkText}>Don't have an account? </Text>
        <Text style={styles.linkHighlight}>Register</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 50, marginBottom: 32 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  appName: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.primary },
  title: { fontSize: 28, fontWeight: '700', color: StyleConfig.colors.text, marginBottom: 4 },
  subtitle: { fontSize: 15, color: StyleConfig.colors.textSecondary, marginBottom: 28 },
  form: { marginBottom: 8 },
  forgotContainer: { alignSelf: 'flex-end', marginTop: -8, marginBottom: 16 },
  forgotText: { color: StyleConfig.colors.primary, fontSize: 13, fontWeight: '500' },
  loginBtn: { width: '100%', marginBottom: 20 },
  linkContainer: { flexDirection: 'row', justifyContent: 'center' },
  linkText: { color: StyleConfig.colors.textSecondary, fontSize: 14 },
  linkHighlight: { color: StyleConfig.colors.primary, fontSize: 14, fontWeight: '600' },
});

export default LoginScreen;
