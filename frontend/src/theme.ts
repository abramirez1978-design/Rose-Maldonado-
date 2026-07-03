// Aura Demo theme derived from /app/design_guidelines.json
export const colors = {
  surface: '#E4EDE4',
  onSurface: '#1C1C1E',
  surfaceSecondary: '#FFFFFF',
  surfaceTertiary: '#D6E3D6',
  surfaceInverse: '#1C1C1E',
  onSurfaceInverse: '#FDFDFA',
  brand: '#5A7160',
  brandDark: '#3D4D41',
  onBrand: '#FFFFFF',
  brandSecondary: '#C7D6C7',
  onBrandSecondary: '#3D4D41',
  brandTertiary: '#DDE8DD',
  onBrandTertiary: '#5A7160',
  success: '#34C759',
  warning: '#FF9F0A',
  error: '#FF3B30',
  border: '#B9CBB9',
  borderStrong: '#9BB19B',
  divider: '#CFDCCF',
  muted: '#5E6E5E',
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
