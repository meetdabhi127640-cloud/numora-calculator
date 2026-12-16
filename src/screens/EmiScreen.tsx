import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateEmi,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryCard } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function EmiScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [amountStr, setAmountStr] = useState('');
  const [rateStr, setRateStr] = useState('');
  const [monthsStr, setMonthsStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'emi';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'emi') {
      setAmountStr(editingEntry.editData.amountStr);
      setRateStr(editingEntry.editData.rateStr);
      setMonthsStr(editingEntry.editData.monthsStr);
    }
  }, [editingEntry]);

  const months = Math.floor(parseNumericInput(monthsStr));

  const result = useMemo(
    () =>
      calculateEmi(
        parseNumericInput(amountStr),
        parseNumericInput(rateStr),
        months
      ),
    [amountStr, rateStr, months]
  );

  const handleSave = () => {
    if (result.principal <= 0 || months <= 0) {
      Alert.alert(
        'Enter Details',
        'Please enter Loan Amount and Tenure (Months).'
      );
      return;
    }
    triggerHaptic('success');
    const rate = parseNumericInput(rateStr);
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'EMI',
      title: `Loan ${formatRupee(result.principal)} • ${months} Months`,
      subtitle: `Interest ${rate}% p.a. • Total Interest ${formatRupee(
        result.totalInterest
      )}`,
      finalValue: `${formatRupee(result.monthlyEmi)}/mo`,
      editData: {
        tab: 'emi',
        amountStr,
        rateStr,
        monthsStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'EMI calculation updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'EMI calculation saved to History.');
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
          label="Editing Saved EMI"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <InputCard
        label="Loan / Product Amount (₹)"
        value={amountStr}
        onChangeText={setAmountStr}
        theme={theme}
      />

      <View style={styles.twoCol}>
        <InputCard
          label="Interest (% p.a.)"
          value={rateStr}
          onChangeText={setRateStr}
          maxLength={6}
          theme={theme}
          style={{ flex: 1 }}
        />
        <InputCard
          label="Tenure (Months)"
          value={monthsStr}
          onChangeText={setMonthsStr}
          maxLength={4}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      <SummaryCard
        lines={[
          { label: 'Principal Amount', value: formatRupee(result.principal) },
          {
            label: 'Total Interest',
            value: `+${formatRupee(result.totalInterest)}`,
          },
          { label: 'Total Payable', value: formatRupee(result.totalPayable) },
        ]}
        finalLabel="Monthly EMI"
        finalValue={formatRupee(result.monthlyEmi)}
        badgeText={`Tenure: ${months} mo`}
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
});
