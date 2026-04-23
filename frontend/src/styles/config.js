/**
 * config.js — Global Style Configuration
 * 
 * Single source of truth for all colors, fonts, spacing,
 * and design tokens used across the entire app.
 * Super Admin can edit these values through the UI.
 */

const StyleConfig = {
  // ─── Colors ───────────────────────────────────────────────
  colors: {
    primary: '#6C5CE7',
    primaryLight: '#A29BFE',
    secondary: '#00CEC9',
    accent: '#FD79A8',
    
    // Backgrounds
    bg: '#0F0F1A',
    surface: '#1A1A2E',
    card: '#16213E',
    cardHover: '#1E2A4A',
    
    // Text
    text: '#FFFFFF',
    textSecondary: '#B0B0C0',
    textMuted: '#6C6C80',
    
    // Status
    success: '#00B894',
    danger: '#FF6B6B',
    warning: '#FDCB6E',
    info: '#74B9FF',
    
    // Borders
    border: '#2D2D44',
    borderLight: '#3D3D55',
    
    // Overlays
    overlay: 'rgba(0, 0, 0, 0.6)',
    glass: 'rgba(255, 255, 255, 0.05)',
  },

  // ─── Typography ───────────────────────────────────────────
  fonts: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    sizes: {
      xs: 10,
      sm: 12,
      md: 14,
      lg: 16,
      xl: 18,
      xxl: 22,
      xxxl: 28,
      display: 36,
    },
  },

  // ─── Spacing ──────────────────────────────────────────────
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    section: 40,
  },

  // ─── Border Radius ────────────────────────────────────────
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    full: 999,
  },

  // ─── Shadows ──────────────────────────────────────────────
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#6C5CE7',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 8,
    },
    glow: {
      shadowColor: '#6C5CE7',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 10,
    },
  },

  // ─── Button Styles ────────────────────────────────────────
  buttonStyle: 'rounded', // 'rounded' or 'square'

  // ─── Animation Durations ──────────────────────────────────
  animation: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
};

export default StyleConfig;
