import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BLACK_THEME, WHITE_THEME } from './src/theme/theme';
import { HistoryEntry, MainTab, ThemeMode } from './src/types/calculator';
import {
  loadHistory,
  loadThemeMode,
  saveHistory,
  saveThemeMode,
} from './src/utils/storage';
import { triggerHaptic } from './src/utils/feedback';
import { HomeScreen } from './src/screens/HomeScreen';
import { DiscountScreen } from './src/screens/DiscountScreen';
import { GstScreen } from './src/screens/GstScreen';
import { EmiScreen } from './src/screens/EmiScreen';
import { SipScreen } from './src/screens/SipScreen';
import { ProfitLossScreen } from './src/screens/ProfitLossScreen';
import { AgeScreen } from './src/screens/AgeScreen';
import { LightBillScreen } from './src/screens/LightBillScreen';
import { BillSplitScreen } from './src/screens/BillSplitScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { AboutScreen } from './src/screens/AboutScreen';

const TAB_TITLES: Record<MainTab, string> = {
  home: 'Numora Calculator',
  discount: 'Discount Calculator',
  gst: 'GST Calculator',
  emi: 'EMI Calculator',
  sip: 'SIP Calculator',
  profit_loss: 'Profit / Loss',
  age: 'Age Calculator',
  light_bill: 'Light Bill Calculator',
  bill_split: 'Bill Split Calculator',
  history: 'History',
  about: 'About',
};

const TABS: { id: MainTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'discount', label: 'Discount' },
  { id: 'gst', label: 'GST' },
  { id: 'emi', label: 'EMI' },
  { id: 'sip', label: 'SIP' },
  { id: 'profit_loss', label: 'Profit/Loss' },
  { id: 'age', label: 'Age' },
  { id: 'light_bill', label: 'Light Bill' },
  { id: 'bill_split', label: 'Bill Split' },
  { id: 'history', label: 'History' },
  { id: 'about', label: 'About' },
];

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<HistoryEntry | null>(null);

  const theme = themeMode === 'dark' ? BLACK_THEME : WHITE_THEME;

  useEffect(() => {
    (async () => {
      const [savedTheme, savedHistory] = await Promise.all([
        loadThemeMode(),
        loadHistory(),
      ]);
      setThemeMode(savedTheme);
      setHistory(savedHistory);
    })();
  }, []);

  const handleToggleTheme = () => {
    triggerHaptic('light');
    const next: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    saveThemeMode(next);
  };

  const handleSaveHistory = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => {
      setHistory((prev) => {
        const next: HistoryEntry[] = [
          {
            ...entry,
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            createdAt: Date.now(),
          },
          ...prev,
        ];
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const handleUpdateHistory = useCallback(
    (id: string, entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => {
      setHistory((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? { ...entry, id, createdAt: Date.now() }
            : item
        );
        saveHistory(next);
        return next;
      });
    },
    []
  );

  const handleEditItem = useCallback((entry: HistoryEntry) => {
    if (!entry.editData) return;
    setEditingEntry(entry);
    setActiveTab(entry.editData.tab);
  }, []);

  const switchTab = useCallback((tab: MainTab) => {
    setEditingEntry(null);
    setActiveTab(tab);
  }, []);

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);




  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const renderTabIcon = (tab: MainTab, color: string) => {
    switch (tab) {
      case 'home':
        return <Ionicons name="grid-outline" size={19} color={color} />;
      case 'discount':
        return <MaterialCommunityIcons name="percent" size={19} color={color} />;
      case 'gst':
        return <Ionicons name="receipt-outline" size={19} color={color} />;
      case 'emi':
        return <Ionicons name="card-outline" size={19} color={color} />;
      case 'sip':
        return <Ionicons name="trending-up-outline" size={19} color={color} />;
      case 'profit_loss':
        return <Ionicons name="cash-outline" size={19} color={color} />;
      case 'age':
        return <Ionicons name="calendar-outline" size={19} color={color} />;
      case 'light_bill':
        return <Ionicons name="flash-outline" size={19} color={color} />;
      case 'bill_split':
        return <Ionicons name="people-outline" size={19} color={color} />;
      case 'history':
        return <Ionicons name="time-outline" size={19} color={color} />;
      case 'about':
        return <Ionicons name="information-circle-outline" size={19} color={color} />;
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.bg }]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />

        {/* Simple Header */}
        <View style={[styles.header, { borderBottomColor: theme.cardBorder }]}>
          <View style={styles.headerLeft}>
            {activeTab !== 'home' ? (
              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  switchTab('home');
                }}
                hitSlop={10}
              >
                <Ionicons name="arrow-back" size={22} color={theme.text} />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  switchTab('about');
                }}
                hitSlop={8}
                style={[
                  styles.headerBtn,
                  { backgroundColor: theme.card, borderColor: theme.cardBorder },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={18}
                  color={theme.text}
                />
              </Pressable>
            )}
          </View>

          <Text
            style={[styles.headerTitle, { color: theme.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {TAB_TITLES[activeTab]}
          </Text>

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                switchTab('history');
              }}
              hitSlop={8}
              style={[
                styles.headerBtn,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={activeTab === 'history' ? theme.accent : theme.text}
              />
            </Pressable>
            <Pressable
              onPress={handleToggleTheme}
              hitSlop={8}
              style={[
                styles.headerBtn,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <Ionicons
                name={themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'}
                size={18}
                color={theme.text}
              />
            </Pressable>
          </View>
        </View>

        {/* Active Module Screen */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={{ flex: 1 }}>
            {activeTab === 'home' ? (
              <HomeScreen
                theme={theme}
                onSelectModule={(tab) => switchTab(tab)}
              />
            ) : null}
            {activeTab === 'discount' ? (
              <DiscountScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'gst' ? (
              <GstScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'emi' ? (
              <EmiScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'sip' ? (
              <SipScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'profit_loss' ? (
              <ProfitLossScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'age' ? (
              <AgeScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'light_bill' ? (
              <LightBillScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'bill_split' ? (
              <BillSplitScreen
                theme={theme}
                onSaveHistory={handleSaveHistory}
                onUpdateHistory={handleUpdateHistory}
                editingEntry={editingEntry}
                onClearEditing={() => setEditingEntry(null)}
              />
            ) : null}
            {activeTab === 'history' ? (
              <HistoryScreen
                theme={theme}
                history={history}
                onDeleteItem={handleDeleteHistory}
                onClearAll={handleClearHistory}
                onEditItem={handleEditItem}
              />
            ) : null}
            {activeTab === 'about' ? <AboutScreen theme={theme} /> : null}
          </View>
        </KeyboardAvoidingView>

        {/* Scrollable Boxed Bottom Tab Bar */}
        <View
          style={[
            styles.tabBarWrap,
            { backgroundColor: theme.tabBg, borderTopColor: theme.tabBorder },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabBarScroll}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              const color = active ? theme.accent : theme.textMuted;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    triggerHaptic('light');
                    switchTab(tab.id);
                  }}
                  style={[
                    styles.tabBox,
                    {
                      backgroundColor: active ? theme.tabActiveBg : theme.card,
                      borderColor: active ? theme.accent : theme.cardBorder,
                    },
                  ]}
                >
                  {renderTabIcon(tab.id, color)}
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: active ? theme.text : theme.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    width: 76,
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerRight: {
    width: 76,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  headerBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarWrap: {
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  tabBarScroll: {
    paddingHorizontal: 10,
    gap: 8,
  },
  tabBox: {
    minWidth: 78,
    height: 58,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
