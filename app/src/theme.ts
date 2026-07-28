// Central design tokens for a calm, wellness-focused look.
export const colors = {
  background: '#F4F7FB',
  surface: '#FFFFFF',
  primary: '#5B8DEF',
  primaryDark: '#3D6FD1',
  accent: '#8BD3C7',
  text: '#1F2A44',
  textMuted: '#6B7593',
  border: '#E2E8F2',
  danger: '#E4677A',
  success: '#4CAF89',
  moodColors: ['#E4677A', '#E9925A', '#E9C65A', '#8BD3C7', '#5B8DEF'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
};

export const MOOD_LABELS = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
