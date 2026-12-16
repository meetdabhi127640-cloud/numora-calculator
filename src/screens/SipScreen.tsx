import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateSip,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryCard } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function SipScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [monthlyStr, setMonthlyStr] = useState('');
  const [rateStr, setRateStr] = useState('');
  const [yearsStr, setYearsStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'sip';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'sip') {
      setMonthlyStr(editingEntry.editData.monthlyStr);
      setRateStr(editingEntry.editData.rateStr);
      setYearsStr(editingEntry.editData.yearsStr);
    }
  }, [editingEntry]);

  const monthly = parseNumericInput(monthlyStr);
  const rate = parseNumericInput(rateStr);
  const years = parseNumericInput(yearsStr);

  const result = useMemo(
    () => calculateSip(monthly, rate, years),
    [monthly, rate, years]
  );

  const investedPct =
    result.maturity > 0 ? Math.round((result.invested / result.maturity) * 100) : 0;
  const returnsPct = result.maturity > 0 ? 100 - investedPct : 0;

  const handleSave = () => {
    if (monthly <= 0 || years <= 0) {
      Alert.alert(
        'Enter SIP Details',
        'Please enter Monthly SIP and Duration (Years).'
      );
      return;
    }
    triggerHaptic('success');
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'SIP',
      title: `${formatRupee(monthly, 0)}/mo • ${rate}% • ${years} yrs`,
      subtitle: `Invested ${formatRupee(result.invested, 0)} • Returns ${formatRupee(
        result.returns,
        0
      )}`,
      finalValue: formatRupee(result.maturity, 0),
      editData: {
        tab: 'sip',
        monthlyStr,
        rateStr,
        yearsStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'SIP calculation updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'SIP calculation saved to History.');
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
          label="Editing Saved SIP"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <InputCard
        label="Monthly SIP (₹)"
        value={monthlyStr}
        onChangeText={setMonthlyStr}
        theme={theme}
      />

      <View style={styles.twoCol}>
        <InputCard
          label="Expected Return (% p.a.)"
          value={rateStr}
          onChangeText={setRateStr}
          maxLength={6}
          theme={theme}
          style={{ flex: 1 }}
        />
        <InputCard
          label="Duration (Years)"
          value={yearsStr}
          onChangeText={setYearsStr}
          maxLength={4}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      {/* Invested vs Returns Ratio Bar */}
      <View
        style={[
          styles.barCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <View style={styles.barHeader}>
          <Text style={[styles.barLabel, { color: theme.textMuted }]}>
            Invested ({investedPct}%)
          </Text>
          <Text style={[styles.barLabel, { color: theme.success }]}>
            Returns ({returnsPct}%)
          </Text>
        </View>
        <View style={[styles.barTrack, { backgroundColor: theme.inputBg }]}>
          <View
            style={[
              styles.barInvested,
              { width: `${investedPct}%`, backgroundColor: theme.accent },
            ]}
          />
          <View
            style={[
              styles.barReturns,
              { width: `${returnsPct}%`, backgroundColor: theme.success },
            ]}
          />
        </View>
      </View>

      <SummaryCard
        lines={[
          { label: 'Total Invested', value: formatRupee(result.invested, 0) },
          { label: 'Est. Returns', value: `+${formatRupee(result.returns, 0)}` },
        ]}
        finalLabel="Maturity Value"
        finalValue={formatRupee(result.maturity, 0)}
        badgeText={`Wealth Gain ${formatRupee(result.returns, 0)}`}
        onSave={handleSave}
        saveLabel={isEditing ? 'Update' : 'Save'}
        theme={theme}
      />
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
    marginTop: 14,
  },
  barCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 14,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  barTrack: {
    height: 10,
    borderRadius: 999,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  barInvested: {
    height: '100%',
  },
  barReturns: {
    height: '100%',
  },
});
