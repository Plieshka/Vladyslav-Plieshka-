/**
 * Dark workshop theme: calm, high-contrast, large touch targets (gloves).
 * All colours are defined here — components never hardcode colours.
 */
export const colors = {
  background: '#121416',
  surface: '#1B1E21',
  surfaceRaised: '#24282C',
  border: '#33383D',
  text: '#ECEFF1',
  textMuted: '#9AA3AB',
  accent: '#E0A84A', // muted amber — primary actions
  onAccent: '#17130B',
  success: '#6BBF8A',
  warning: '#E0A84A',
  danger: '#E06C6C',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
} as const;

export const typography = {
  caption: 14,
  body: 17,
  bodyLarge: 19,
  title: 22,
  headline: 28,
  numeric: 32,
} as const;

/** Minimum touch target (dp). Material recommends 48; we go bigger for gloves. */
export const TOUCH_MIN = 56;
