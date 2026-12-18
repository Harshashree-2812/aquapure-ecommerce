import type { ViewStyle } from 'react-native';

export interface AppTheme {
  dark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryDark: string;
  aquaSoft: string;
  accent: string;
  copper: string;
  copperSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  danger: string;
}

export const LIGHT_THEME: AppTheme = {
  dark: false,
  background: '#F6FAFB',
  surface: '#FFFFFF',
  surfaceAlt: '#ECFDFB',
  card: '#FFFFFF',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E1EFF2',
  primary: '#0D9488',
  primaryDark: '#0F766E',
  aquaSoft: '#CCFBF1',
  accent: '#06B6D4',
  copper: '#B45309',
  copperSoft: '#FEF3C7',
  success: '#059669',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  danger: '#EF4444',
};

export const DARK_THEME: AppTheme = {
  dark: true,
  background: '#071418',
  surface: '#0F2229',
  surfaceAlt: '#132D36',
  card: '#11262E',
  text: '#F0FDFA',
  textMuted: '#94A3B8',
  border: '#1E3F4A',
  primary: '#2DD4BF',
  primaryDark: '#14B8A6',
  aquaSoft: '#134E4A',
  accent: '#22D3EE',
  copper: '#FBBF24',
  copperSoft: '#451A03',
  success: '#34D399',
  successSoft: '#064E3B',
  warning: '#FBBF24',
  danger: '#F87171',
};

export function cardShadow(theme: AppTheme, level: 'sm' | 'md' = 'sm'): ViewStyle {
  if (theme.dark) {
    return {
      shadowColor: '#000000',
      shadowOpacity: level === 'md' ? 0.35 : 0.2,
      shadowRadius: level === 'md' ? 14 : 8,
      shadowOffset: { width: 0, height: level === 'md' ? 6 : 3 },
      elevation: level === 'md' ? 5 : 2,
    };
  }
  return {
    shadowColor: '#0F766E',
    shadowOpacity: level === 'md' ? 0.1 : 0.06,
    shadowRadius: level === 'md' ? 16 : 10,
    shadowOffset: { width: 0, height: level === 'md' ? 6 : 3 },
    elevation: level === 'md' ? 4 : 2,
  };
}
