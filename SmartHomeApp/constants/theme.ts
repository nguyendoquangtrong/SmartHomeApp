import { Platform } from 'react-native';

// ─── Design System ─────────────────────────────────────────────────────────────
// Palette: Warm Neutral Background + Deep Indigo accent
// Background: #F0EFEB (warm parchment — not blinding white)
// Card: #FFFFFF (pure white, pops against warm BG)
// Primary: #4F46E5 (deep indigo — readable, premium)
// Text: #111827 (near-black, max contrast)
// Subtext: #6B7280 (cool gray, distinct from BG)
// Border: #E2E0F0 (slightly purple-tinted)

const PRIMARY = '#4F46E5';       // Deep Indigo
const SUCCESS = '#16A34A';       // Forest Green
const ERROR   = '#DC2626';       // Clear Red
const WARNING = '#D97706';       // Amber

export const Colors = {
  light: {
    text: '#111827',             // Near-black — max readability
    background: '#F0EFEB',       // Warm parchment — not eye-straining white
    tint: PRIMARY,
    icon: '#6B7280',             // Medium gray — clearly distinct from bg
    tabIconDefault: '#9CA3AF',
    tabIconSelected: PRIMARY,
    card: '#FFFFFF',             // Cards pop against the warm background
    border: '#E2E0F0',           // Soft lavender-gray border
    error: ERROR,
    success: SUCCESS,
    warning: WARNING,
    gradientStart: '#F0EFEB',
    gradientEnd: '#E8E6F5',      // Barely perceptible lavender tint
  },
  dark: {
    // Force light mode for consistent brand look
    text: '#111827',
    background: '#F0EFEB',
    tint: PRIMARY,
    icon: '#6B7280',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: PRIMARY,
    card: '#FFFFFF',
    border: '#E2E0F0',
    error: ERROR,
    success: SUCCESS,
    warning: WARNING,
    gradientStart: '#F0EFEB',
    gradientEnd: '#E8E6F5',
  },
};
