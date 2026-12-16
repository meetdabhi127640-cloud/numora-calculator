import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateProfitLoss,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryLine } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function ProfitLossScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [costStr, setCostStr] = useState('');
  const [sellStr, setSellStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'profit_loss';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'profit_loss') {
      setCostStr(editingEntry.editData.costStr);
      setSellStr(editingEntry.editData.sellStr);
    }
  }, [editingEntry]);

  const result = useMemo(
    () =>
      calculateProfitLoss(
        parseNumericInput(costStr),
        parseNumericInput(sellStr)
      ),
    [costStr, sellStr]
  );

  const statusColor = !result.hasValues
    ? theme.accent
    : result.isProfit
    ? theme.success
    : theme.danger;

  const badgeText = !result.hasValues
    ? 'Enter cost & selling price'
    : result.diff === 0
    ? 'No Profit, No Loss'
    : result.isProfit
    ? 'You made a profit'
    : 'You made a loss';

  const barRatio =
    result.cost > 0
      ? Math.min(100, Math.max(0, (result.amount / (result.cost + result.amount)) * 100))
      : 0;

  const handleSave = () => {
    if (!result.hasValues) {
      Alert.alert('Enter Prices', 'Please enter Cost Price and Selling Price.');
      return;
    }
    triggerHaptic('success');
    const label = result.isProfit ? 'Profit' : 'Loss';
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Profit/Loss',
      title: `Cost ${formatRupee(result.cost)} → Sell ${formatRupee(result.sell)}`,
      subtitle: `${label} ${result.percent.toFixed(2)}%`,
      finalValue: `${result.isProfit ? '+' : '-'}${formatRupee(result.amount)}`,
      editData: {
        tab: 'profit_loss',
        costStr,
        sellStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'Profit / Loss updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'Profit / Loss calculation saved to History.');
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {isEditing ? (
        <EditingBanner
          label="Editing Saved Profit / Loss"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <View style={styles.twoCol}>
        <InputCard
          label="Cost Price (₹)"
          value={costStr}
          onChangeText={setCostStr}
          theme={theme}
          style={{ flex: 1 }}
        />
        <InputCard
          label="Selling Price (₹)"
          value={sellStr}
          onChangeText={setSellStr}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      <View
        style={[
          styles.summaryCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <SummaryLine label="Cost Price" value={formatRupee(result.cost)} theme={theme} />
        <SummaryLine label="Selling Price" value={formatRupee(result.sell)} theme={theme} />

        <View style={[styles.divider, { backgroundColor: theme.divider }]} />

        <View style={styles.rowBetween}>
          <Text style={[styles.resultTitle, { color: statusColor }]}>
            {result.isProfit ? 'Profit' : 'Loss'}
          </Text>
          <Text
            style={[styles.resultValue, { color: statusColor }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.45}
          >
            {formatRupee(result.amount)}
          </Text>
        </View>

        <View style={styles.rowBetween}>
          <Text style={[styles.pctLabel, { color: theme.textMuted }]}>
            {result.isProfit ? 'Profit %' : 'Loss %'}
          </Text>
          <Text style={[styles.pctValue, { color: statusColor }]}>
            {result.percent.toFixed(2)}%
          </Text>
        </View>

        <View style={[styles.barTrack, { backgroundColor: theme.inputBg }]}>
          <View
            style={[
              styles.barLeft,
              {
                width: `${100 - barRatio}%`,
                backgroundColor: theme.accent,
              },
            ]}
          />
          <View
            style={[
              styles.barRight,
              {
                width: `${barRatio}%`,
                backgroundColor: statusColor,
              },
            ]}
          />
        </View>
        <View style={styles.barLabels}>
          <Text style={[styles.barTiny, { color: theme.textMuted }]}>Cost</Text>
          <Text style={[styles.barTiny, { color: statusColor }]}>
            {result.isProfit ? 'Profit' : 'Loss'}
          </Text>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.pillWrap}>
            <View style={[styles.badgePill, { backgroundColor: statusColor }]}>
              <Text
                style={styles.badgeText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {badgeText}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              triggerHaptic('light');
              handleSave();
            }}
            style={[
              styles.saveBtn,
              { borderColor: theme.accent, backgroundColor: theme.accentSoft },
            ]}
          >
            <Ionicons name="save-outline" size={16} color={theme.accent} />
            <Text style={[styles.saveBtnText, { color: theme.accent }]}>
              {isEditing ? 'Update' : 'Save'}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 18,
    paddingBottom: 32,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '700',
    flexShrink: 0,
  },
  resultValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 26,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  pctLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  pctValue: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: 999,
    flexDirection: 'row',
    overflow: 'hidden',
    marginTop: 8,
  },
  barLeft: {
    height: '100%',
  },
  barRight: {
    height: '100%',
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 16,
  },
  barTiny: {
    fontSize: 12,
    fontWeight: '600',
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
  badgePill: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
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
