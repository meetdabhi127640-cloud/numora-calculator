import { ThemeMode } from '../types/calculator';

export interface ThemePalette {
  mode: ThemeMode;
  bg: string;
  card: string;
  cardBorder: string;
  inputBg: string;
  inputBorder: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  success: string;
  danger: string;
  divider: string;
  tabBg: string;
  tabBorder: string;
  tabActiveBg: string;
}

export const BLACK_THEME: ThemePalette = {
  mode: 'dark',
  bg: '#060A14',
  card: '#0D1322',
  cardBorder: '#1D273B',
  inputBg: '#191D24',
  inputBorder: '#2A3142',
  text: '#FFFFFF',
  textMuted: '#8B95A9',
  accent: '#6C7BFF',
  accentSoft: 'rgba(108, 123, 255, 0.14)',
  success: '#16C759',
  danger: '#EF4444',
  divider: '#1C2538',
  tabBg: '#090E1A',
  tabBorder: '#1D273B',
  tabActiveBg: '#131C30',
};

export const WHITE_THEME: ThemePalette = {
  mode: 'light',
  bg: '#F4F6FA',
  card: '#FFFFFF',
  cardBorder: '#E2E8F0',
  inputBg: '#F1F5F9',
  inputBorder: '#CBD5E1',
  text: '#0F172A',
  textMuted: '#64748B',
  accent: '#4F46E5',
  accentSoft: 'rgba(79, 70, 229, 0.10)',
  success: '#16A34A',
  danger: '#DC2626',
  divider: '#E2E8F0',
  tabBg: '#FFFFFF',
  tabBorder: '#E2E8F0',
  tabActiveBg: '#EEF2FF',
};
