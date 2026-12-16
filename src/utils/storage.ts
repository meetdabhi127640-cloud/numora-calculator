import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryEntry, ThemeMode } from '../types/calculator';

const KEYS = {
  HISTORY: '@mcdc_simple_history_v1',
  THEME: '@mcdc_simple_theme_v1',
};

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.THEME);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export async function saveThemeMode(mode: ThemeMode) {
  try {
    await AsyncStorage.setItem(KEYS.THEME, mode);
  } catch {
    // ignore
  }
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveHistory(items: HistoryEntry[]) {
  try {
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // ignore
  }
}
