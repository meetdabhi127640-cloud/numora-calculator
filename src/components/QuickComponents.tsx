import React from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemePalette } from '../theme/theme';
import { triggerHaptic } from '../utils/feedback';

export function EditingBanner({
  label,
  onCancel,
  theme,
}: {
  label: string;
  onCancel: () => void;
  theme: ThemePalette;
}) {
  return (
    <View
      style={[
        styles.editBanner,
        { backgroundColor: theme.accentSoft, borderColor: theme.accent },
      ]}
    >
      <View style={styles.editBannerLeft}>
        <Ionicons name="create-outline" size={16} color={theme.accent} />
        <Text style={[styles.editBannerText, { color: theme.text }]}>
          {label}
        </Text>
      </View>
      <Pressable
        onPress={() => {
          triggerHaptic('light');
          onCancel();
        }}
        hitSlop={8}
      >
        <Text style={[styles.editCancelText, { color: theme.accent }]}>
          Cancel
        </Text>
      </Pressable>
    </View>
  );
}

export function InputCard({
  label,
  value,
  onChangeText,
  theme,
  placeholder = '0',
  maxLength = 14,
  style,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  theme: ThemePalette;
  placeholder?: string;
  maxLength?: number;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
        },
        style,
      ]}
    >
      <Text
        style={[styles.label, { color: theme.textMuted }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        maxLength={maxLength}
        selectTextOnFocus
        style={[
          styles.inputBox,
          {
            backgroundColor: theme.inputBg,
            borderColor: theme.inputBorder,
            color: theme.text,
          },
        ]}
      />
    </View>
  );
}

export function SummaryLine({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ThemePalette;
}) {
  return (
    <View style={styles.summaryLine}>
      <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Text
        style={[styles.summaryValue, { color: theme.text }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
        {value}
      </Text>
    </View>
  );
}

export function SummaryCard({
  lines,
  finalLabel,
  finalValue,
  badgeText,
  onSave,
  saveLabel = 'Save',
  theme,
}: {
  lines: { label: string; value: string }[];
  finalLabel: string;
  finalValue: string;
  badgeText: string;
  onSave: () => void;
  saveLabel?: string;
  theme: ThemePalette;
}) {
  return (
    <View
      style={[
        styles.summaryCard,
        {
          backgroundColor: theme.card,
          borderColor: theme.cardBorder,
        },
      ]}
    >
      {lines.map((row) => (
        <SummaryLine
          key={row.label}
          label={row.label}
          value={row.value}
          theme={theme}
        />
      ))}

      <View style={[styles.divider, { backgroundColor: theme.divider }]} />

      <View style={styles.finalRow}>
        <Text style={[styles.finalLabel, { color: theme.accent }]}>
          {finalLabel}
        </Text>
        <Text
          style={[styles.finalValue, { color: theme.accent }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.4}
        >
          {finalValue}
        </Text>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.pillWrap}>
          <View style={[styles.savePill, { backgroundColor: theme.success }]}>
            <Text
              style={styles.savePillText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {badgeText}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => {
            triggerHaptic('light');
            onSave();
          }}
          style={({ pressed }) => [
            styles.saveBtn,
            {
              borderColor: theme.accent,
              backgroundColor: theme.accentSoft,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <Ionicons name="save-outline" size={16} color={theme.accent} />
          <Text style={[styles.saveBtnText, { color: theme.accent }]}>
            {saveLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  editBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editBannerText: {
    fontSize: 13,
    fontWeight: '700',
  },
  editCancelText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    minWidth: 0,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    includeFontPadding: false,
  },
  inputBox: {
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
    overflow: 'hidden',
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    gap: 12,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 0,
  },
  summaryValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  finalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  finalLabel: {
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 0,
  },
  finalValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 26,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  pillWrap: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
  },
  savePill: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  savePillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  saveBtn: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
