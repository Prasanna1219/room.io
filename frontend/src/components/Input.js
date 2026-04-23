/**
 * Input.js — Text input with label, error, show/hide toggle
 */

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import StyleConfig from '../styles/config';

const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  maxLength,
  multiline = false,
  numberOfLines = 1,
  style,
  inputStyle,
  editable = true,
}) => {
  const [isSecure, setIsSecure] = useState(secureTextEntry);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.focused,
          error && styles.errorBorder,
          !editable && styles.disabledWrapper,
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.multiline, inputStyle]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={StyleConfig.colors.textMuted}
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={editable}
        />
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setIsSecure(!isSecure)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeText}>{isSecure ? '👁' : '🙈'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: StyleConfig.spacing.lg,
  },
  label: {
    color: StyleConfig.colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: StyleConfig.colors.surface,
    borderRadius: StyleConfig.radius.md,
    borderWidth: 1,
    borderColor: StyleConfig.colors.border,
    paddingHorizontal: 14,
  },
  focused: {
    borderColor: StyleConfig.colors.primary,
    backgroundColor: StyleConfig.colors.bg,
  },
  errorBorder: {
    borderColor: StyleConfig.colors.danger,
  },
  disabledWrapper: {
    opacity: 0.5,
  },
  input: {
    flex: 1,
    color: StyleConfig.colors.text,
    fontSize: 15,
    paddingVertical: 14,
  },
  multiline: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  eyeButton: {
    padding: 8,
  },
  eyeText: {
    fontSize: 18,
  },
  errorText: {
    color: StyleConfig.colors.danger,
    fontSize: 12,
    marginTop: 4,
  },
});

export default Input;
