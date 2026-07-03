// Aura Demo theme derived from /app/design_guidelines.json
export const colors = {
  surface: '#3D4D41',
  onSurface: '#F0F4F0',
  surfaceSecondary: '#4E5F53',
  surfaceTertiary: '#556759',
  surfaceInverse: '#F0F4F0',
  onSurfaceInverse: '#1C1C1E',
  brand: '#8FAB92',
  brandDark: '#5A7160',
  onBrand: '#0F1811',
  brandSecondary: '#556759',
  onBrandSecondary: '#DDE8DD',
  brandTertiary: '#4A5B4E',
  onBrandTertiary: '#C3D3C5',
  success: '#4CD964',
  warning: '#FFB84A',
  error: '#FF6B60',
  border: '#556759',
  borderStrong: '#6B7E6E',
  divider: '#4A5B4E',
  muted: '#A8B5AA',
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
