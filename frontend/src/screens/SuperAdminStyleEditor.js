/**
 * SuperAdminStyleEditor.js — Global style editor (Screen 19)
 * Only accessible by Super Admin
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import StyleConfig from '../styles/config';
import Button from '../components/Button';
import Card from '../components/Card';
import apiClient from '../api/client';

const SuperAdminStyleEditor = ({ navigation }) => {
  const [styles_, setStyles_] = useState({
    primaryColor: StyleConfig.colors.primary,
    secondaryColor: StyleConfig.colors.secondary,
    bgColor: StyleConfig.colors.bg,
    cardBg: StyleConfig.colors.card,
    textColor: StyleConfig.colors.text,
    borderRadius: StyleConfig.radius.lg,
    buttonStyle: 'rounded',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStyles();
  }, []);

  const loadStyles = async () => {
    try {
      const response = await apiClient.get('/styles');
      if (response.data.data?.styles) {
        setStyles_((prev) => ({ ...prev, ...response.data.data.styles }));
      }
    } catch (e) { /* use defaults */ }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await apiClient.put('/admin/styles', styles_);
      Alert.alert('Success', 'Styles updated! Changes will reflect across the app.');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save styles');
    }
    setLoading(false);
  };

  const ColorField = ({ label, value, field }) => (
    <View style={editorStyles.field}>
      <Text style={editorStyles.label}>{label}</Text>
      <View style={editorStyles.colorRow}>
        <View style={[editorStyles.colorSwatch, { backgroundColor: value }]} />
        <TextInput
          style={editorStyles.colorInput}
          value={value}
          onChangeText={(v) => setStyles_({ ...styles_, [field]: v })}
          placeholder="#000000"
          placeholderTextColor={StyleConfig.colors.textMuted}
        />
      </View>
    </View>
  );

  return (
    <ScrollView style={editorStyles.container} contentContainerStyle={editorStyles.scroll}>
      <View style={editorStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={editorStyles.backBtn}>
          <Text style={editorStyles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={editorStyles.headerTitle}>🎨 Style Editor</Text>
        <View style={{ width: 40 }} />
      </View>

      <Text style={editorStyles.description}>
        Customize the app's look and feel. Changes apply across the entire app.
      </Text>

      <ColorField label="Primary Color" value={styles_.primaryColor} field="primaryColor" />
      <ColorField label="Secondary Color" value={styles_.secondaryColor} field="secondaryColor" />
      <ColorField label="Background" value={styles_.bgColor} field="bgColor" />
      <ColorField label="Card Background" value={styles_.cardBg} field="cardBg" />

      {/* Live Preview */}
      <Text style={editorStyles.sectionTitle}>Live Preview</Text>
      <Card style={{ backgroundColor: styles_.cardBg, marginBottom: 12 }}>
        <Text style={{ color: styles_.textColor || '#fff', fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Sample Card
        </Text>
        <Text style={{ color: '#B0B0C0', fontSize: 13, marginBottom: 12 }}>
          This is how cards will look
        </Text>
        <View style={{ backgroundColor: styles_.primaryColor, paddingVertical: 12, borderRadius: styles_.buttonStyle === 'rounded' ? 14 : 4, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Sample Button</Text>
        </View>
      </Card>

      {/* Button Style Toggle */}
      <View style={editorStyles.field}>
        <Text style={editorStyles.label}>Button Style</Text>
        <View style={editorStyles.toggleRow}>
          <TouchableOpacity
            style={[editorStyles.toggle, styles_.buttonStyle === 'rounded' && editorStyles.toggleActive]}
            onPress={() => setStyles_({ ...styles_, buttonStyle: 'rounded' })}
          >
            <Text style={[editorStyles.toggleText, styles_.buttonStyle === 'rounded' && editorStyles.toggleTextActive]}>Rounded</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[editorStyles.toggle, styles_.buttonStyle === 'square' && editorStyles.toggleActive]}
            onPress={() => setStyles_({ ...styles_, buttonStyle: 'square' })}
          >
            <Text style={[editorStyles.toggleText, styles_.buttonStyle === 'square' && editorStyles.toggleTextActive]}>Square</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Button title="Save Styles" onPress={handleSave} loading={loading} style={editorStyles.saveBtn} />
    </ScrollView>
  );
};

const editorStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: StyleConfig.colors.bg },
  scroll: { paddingHorizontal: 24, paddingTop: 50, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { fontSize: 24, color: StyleConfig.colors.text },
  headerTitle: { fontSize: 20, fontWeight: '700', color: StyleConfig.colors.text },
  description: { color: StyleConfig.colors.textSecondary, fontSize: 14, marginBottom: 24, lineHeight: 20 },
  field: { marginBottom: 20 },
  label: { color: StyleConfig.colors.textSecondary, fontSize: 13, fontWeight: '500', marginBottom: 8 },
  colorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  colorSwatch: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: StyleConfig.colors.border },
  colorInput: { flex: 1, backgroundColor: StyleConfig.colors.surface, borderRadius: 10, borderWidth: 1, borderColor: StyleConfig.colors.border, color: StyleConfig.colors.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: StyleConfig.colors.text, marginBottom: 12, marginTop: 8 },
  toggleRow: { flexDirection: 'row', gap: 8 },
  toggle: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: StyleConfig.colors.surface, borderWidth: 1, borderColor: StyleConfig.colors.border, alignItems: 'center' },
  toggleActive: { backgroundColor: StyleConfig.colors.primary, borderColor: StyleConfig.colors.primary },
  toggleText: { color: StyleConfig.colors.textSecondary, fontSize: 14, fontWeight: '500' },
  toggleTextActive: { color: '#fff' },
  saveBtn: { width: '100%', marginTop: 16 },
});

export default SuperAdminStyleEditor;
