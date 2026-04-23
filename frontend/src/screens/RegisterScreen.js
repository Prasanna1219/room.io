/**
 * RegisterScreen.js — User registration
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import StyleConfig from '../styles/config';
import Input from '../components/Input';
import Button from '../components/Button';
import useAuthStore from '../store/authStore';

const RegisterScreen = ({ navigation }) => {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const register = useAuthStore((s) => s.register);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^[0-9]{10,15}$/.test(form.phone)) errs.phone = 'Enter a valid 10-15 digit phone number';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await register(form);
    setLoading(false);
    if (!result.success) {
      Alert.alert('Registration Failed', result.message);
    }
    // On success, authStore sets isAuthenticated → AppNavigator switches to MainNavigator
  };

  const updateField = (key, value) => {
    setForm({ ...form, [key]: value });
    if (errors[key]) setErrors({ ...errors, [key]: null });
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

      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Join Room.io today</Text>

      <View style={styles.form}>
        <Input label="Full Name" value={form.name} onChangeText={(v) => updateField('name', v)} placeholder="Enter your full name" error={errors.name} autoCapitalize="words" />
        <Input label="Phone Number" value={form.phone} onChangeText={(v) => updateField('phone', v)} placeholder="Enter 10-digit phone number" error={errors.phone} keyboardType="phone-pad" maxLength={15} />
        <Input label="Email" value={form.email} onChangeText={(v) => updateField('email', v)} placeholder="Enter your email" error={errors.email} keyboardType="email-address" />
        <Input label="Password" value={form.password} onChangeText={(v) => updateField('password', v)} placeholder="Minimum 6 characters" error={errors.password} secureTextEntry />
        <Input label="Confirm Password" value={form.confirmPassword} onChangeText={(v) => updateField('confirmPassword', v)} placeholder="Re-enter your password" error={errors.confirmPassword} secureTextEntry />
      </View>

      <Button title="Register" onPress={handleRegister} loading={loading} style={styles.registerBtn} />

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkContainer}>
        <Text style={styles.linkText}>Already have an account? </Text>
        <Text style={styles.linkHighlight}>Login</Text>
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
  registerBtn: { width: '100%', marginBottom: 20 },
  linkContainer: { flexDirection: 'row', justifyContent: 'center' },
  linkText: { color: StyleConfig.colors.textSecondary, fontSize: 14 },
  linkHighlight: { color: StyleConfig.colors.primary, fontSize: 14, fontWeight: '600' },
});

export default RegisterScreen;
