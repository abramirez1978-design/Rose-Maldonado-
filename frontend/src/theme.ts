// Aura Demo theme derived from /app/design_guidelines.json
export const colors = {
  surface: '#FDFDFA',
  onSurface: '#1C1C1E',
  surfaceSecondary: '#FFFFFF',
  surfaceTertiary: '#F2F2F0',
  surfaceInverse: '#1C1C1E',
  onSurfaceInverse: '#FDFDFA',
  brand: '#5A7160',
  brandDark: '#3D4D41',
  onBrand: '#FFFFFF',
  brandSecondary: '#E8EBE9',
  onBrandSecondary: '#3D4D41',
  brandTertiary: '#F4F5F4',
  onBrandTertiary: '#5A7160',
  success: '#34C759',
  warning: '#FF9F0A',
  error: '#FF3B30',
  border: '#E5E5E5',
  borderStrong: '#CCCCCC',
  divider: '#F0F0F0',
  muted: '#6E6E70',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const fonts = {
  display: 'System',
  text: 'System',
  mono: 'Menlo',
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;
