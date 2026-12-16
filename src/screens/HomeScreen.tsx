import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemePalette } from '../theme/theme';
import { MainTab, ModuleCategory } from '../types/calculator';
import { triggerHaptic } from '../utils/feedback';

interface ModuleDef {
  id: Exclude<MainTab, 'home' | 'history'>;
  title: string;
  category: Exclude<ModuleCategory, 'All'>;
  keywords: string;
  iconColor: string;
  lightBg: string;
  darkTint: string;
  iconLib: 'ion' | 'mci';
  iconName: string;
}

const MODULES: ModuleDef[] = [
  {
    id: 'discount',
    title: 'Discount',
    category: 'Shopping & Tax',
    keywords: 'offer price off save shopping tax',
    iconColor: '#16A34A',
    lightBg: '#DCFCE7',
    darkTint: 'rgba(22, 163, 74, 0.16)',
    iconLib: 'mci',
    iconName: 'percent',
  },
  {
    id: 'gst',
    title: 'GST Calculator',
    category: 'Shopping & Tax',
    keywords: 'tax cgst sgst inclusive exclusive bill',
    iconColor: '#E11D48',
    lightBg: '#FFE4E6',
    darkTint: 'rgba(225, 29, 72, 0.16)',
    iconLib: 'ion',
    iconName: 'receipt-outline',
  },
  {
    id: 'emi',
    title: 'EMI Calculator',
    category: 'Finance & Loan',
    keywords: 'loan monthly interest bank finance',
    iconColor: '#EA580C',
    lightBg: '#FFEDD5',
    darkTint: 'rgba(234, 88, 12, 0.16)',
    iconLib: 'ion',
    iconName: 'card-outline',
  },
  {
    id: 'sip',
    title: 'SIP Calculator',
    category: 'Finance & Loan',
    keywords: 'mutual fund investment returns maturity',
    iconColor: '#2563EB',
    lightBg: '#DBEAFE',
    darkTint: 'rgba(37, 99, 235, 0.16)',
    iconLib: 'ion',
    iconName: 'trending-up-outline',
  },
  {
    id: 'profit_loss',
    title: 'Profit / Loss',
    category: 'Finance & Loan',
    keywords: 'margin cost selling business gain',
    iconColor: '#059669',
    lightBg: '#D1FAE5',
    darkTint: 'rgba(5, 150, 105, 0.16)',
    iconLib: 'ion',
    iconName: 'cash-outline',
  },
  {
    id: 'bill_split',
    title: 'Bill Split',
    category: 'Daily & Health',
    keywords: 'tip friends share who pays whom equal',
    iconColor: '#0284C7',
    lightBg: '#E0F2FE',
    darkTint: 'rgba(2, 132, 199, 0.16)',
    iconLib: 'ion',
    iconName: 'people-outline',
  },
  {
    id: 'light_bill',
    title: 'Light Bill',
    category: 'Shopping & Tax',
    keywords: 'electricity meter reading unit power',
    iconColor: '#D97706',
    lightBg: '#FEF3C7',
    darkTint: 'rgba(217, 119, 6, 0.16)',
    iconLib: 'ion',
    iconName: 'flash-outline',
  },
  {
    id: 'age',
    title: 'Age Calculator',
    category: 'Daily & Health',
    keywords: 'birthday dob date years months days',
    iconColor: '#0D9488',
    lightBg: '#CCFBF1',
    darkTint: 'rgba(13, 148, 136, 0.16)',
    iconLib: 'ion',
    iconName: 'calendar-outline',
  },
];

export function HomeScreen({
  theme,
  onSelectModule,
}: {
  theme: ThemePalette;
  onSelectModule: (tab: Exclude<MainTab, 'home' | 'history'>) => void;
}) {
  const [search, setSearch] = useState('');

  const isDark = theme.mode === 'dark';

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MODULES;
    return MODULES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.keywords.toLowerCase().includes(q)
    );
  }, [search]);

  const renderIcon = (mod: ModuleDef) => {
    if (mod.iconLib === 'mci') {
      return (
        <MaterialCommunityIcons
          name={mod.iconName as keyof typeof MaterialCommunityIcons.glyphMap}
          size={22}
          color={mod.iconColor}
        />
      );
    }
    return (
      <Ionicons
        name={mod.iconName as keyof typeof Ionicons.glyphMap}
        size={22}
        color={mod.iconColor}
      />
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Top Brand Title */}
      <View style={styles.brandSection}>
        <Text style={[styles.brandTitle, { color: theme.text }]}>
          Numora Calculator
        </Text>
      </View>

      {/* Top Search Bar */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: theme.card,
            borderColor: theme.cardBorder,
          },
        ]}
      >
        <Ionicons name="search" size={18} color={theme.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search modules..."
          placeholderTextColor={theme.textMuted}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {search.length > 0 ? (
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setSearch('');
            }}
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={18} color={theme.textMuted} />
          </Pressable>
        ) : (
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        )}
      </View>

      {/* All Modules Header */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          All Modules
        </Text>
        {search.length > 0 ? (
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setSearch('');
            }}
          >
            <Text style={[styles.seeAllText, { color: theme.accent }]}>
              Show All →
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* 2-Column Module Grid */}
      {filteredModules.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
        >
          <Ionicons name="search-outline" size={32} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No matching module
          </Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            Try another keyword or tap "Show All"
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {filteredModules.map((mod) => (
            <Pressable
              key={mod.id}
              onPress={() => {
                triggerHaptic('light');
                onSelectModule(mod.id);
              }}
              style={({ pressed }) => [
                styles.moduleCard,
                {
                  backgroundColor: isDark ? theme.card : mod.lightBg,
                  borderColor: isDark ? theme.cardBorder : 'rgba(15, 23, 42, 0.06)',
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.moduleIconWrap,
                  {
                    backgroundColor: isDark ? mod.darkTint : '#FFFFFF',
                  },
                ]}
              >
                {renderIcon(mod)}
              </View>
              <Text
                style={[styles.moduleTitle, { color: theme.text }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {mod.title}
              </Text>
              <Text
                style={[styles.moduleCat, { color: theme.textMuted }]}
                numberOfLines={1}
              >
                {mod.category}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 14,
    paddingBottom: 30,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: 14,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 48,
    gap: 10,
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 8,
    includeFontPadding: false,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  moduleCard: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  moduleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  moduleCat: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 3,
    textAlign: 'center',
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12,
    marginTop: 4,
  },
});

