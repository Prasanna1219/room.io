/**
 * Button.js — Reusable button with variants
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import StyleConfig from '../styles/config';

const Button = ({
  title,
  onPress,
  variant = 'primary', // primary, outlined, danger, ghost
  size = 'md', // sm, md, lg
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'outlined':
        return styles.outlined;
      case 'danger':
        return styles.danger;
      case 'ghost':
        return styles.ghost;
      default:
        return styles.primary;
    }
  };

  const getTextVariantStyle = () => {
    switch (variant) {
      case 'outlined':
        return styles.outlinedText;
      case 'danger':
        return styles.dangerText;
      case 'ghost':
        return styles.ghostText;
      default:
        return styles.primaryText;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return styles.sm;
      case 'lg':
        return styles.lg;
      default:
        return styles.md;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.base,
        getVariantStyle(),
        getSizeStyle(),
        (disabled || loading) && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outlined' ? StyleConfig.colors.primary : '#fff'}
        />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, getTextVariantStyle(), textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: StyleConfig.radius.lg,
    gap: 8,
  },
  primary: {
    backgroundColor: StyleConfig.colors.primary,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: StyleConfig.colors.primary,
  },
  danger: {
    backgroundColor: StyleConfig.colors.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  sm: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  md: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  lg: {
    paddingVertical: 18,
    paddingHorizontal: 32,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  outlinedText: {
    color: StyleConfig.colors.primary,
    fontSize: 15,
  },
  dangerText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  ghostText: {
    color: StyleConfig.colors.primary,
    fontSize: 15,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default Button;
