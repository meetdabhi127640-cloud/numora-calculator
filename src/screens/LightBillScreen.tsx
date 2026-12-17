import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateLightBill,
  formatNumber,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryCard } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function LightBillScreen({

  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [oldStr, setOldStr] = useState('');
  const [newStr, setNewStr] = useState('');
  const [rateStr, setRateStr] = useState('');
  const [fixedStr, setFixedStr] = useState('');
  const [taxStr, setTaxStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'light_bill';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'light_bill') {
      setOldStr(editingEntry.editData.oldStr);
      setNewStr(editingEntry.editData.newStr);
      setRateStr(editingEntry.editData.rateStr);
      setFixedStr(editingEntry.editData.fixedStr);
      setTaxStr(editingEntry.editData.taxStr);
    }
  }, [editingEntry]);

  const oldReading = parseNumericInput(oldStr);
  const newReading = parseNumericInput(newStr);
  const rate = parseNumericInput(rateStr);
  const fixed = parseNumericInput(fixedStr);
  const tax = parseNumericInput(taxStr);

  const result = useMemo(
    () => calculateLightBill(oldReading, newReading, rate, fixed, tax),
    [oldReading, newReading, rate, fixed, tax]
  );

  const handleSave = () => {
    if (result.totalBill <= 0) {
      Alert.alert(
        'Enter Readings',
        'Please enter Meter Readings and Rate per Unit.'
      );
      return;
    }
    triggerHaptic('success');
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Light Bill',
      title: `${formatNumber(result.unitsUsed, 0)} Units @ ${formatRupee(rate)}/unit`,
      subtitle: `Fixed ${formatRupee(result.fixedCharge)} • Tax ${tax}%`,
      finalValue: formatRupee(result.totalBill),
      editData: {
        tab: 'light_bill',
        oldStr,
        newStr,
        rateStr,
        fixedStr,
        taxStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'Light Bill updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'Light Bill calculation saved to History.');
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
          label="Editing Saved Light Bill"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <View style={styles.twoCol}>
        <InputCard
          label="Old Reading"
          value={oldStr}
          onChangeText={setOldStr}
          maxLength={10}
          theme={theme}
          style={{ flex: 1 }}
        />
        <InputCard
          label="New Reading"
          value={newStr}
          onChangeText={setNewStr}
          maxLength={10}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      <InputCard
        label="Rate per Unit (₹)"
        value={rateStr}
        onChangeText={setRateStr}
        maxLength={8}
        theme={theme}
        style={{ marginTop: 14 }}
      />

      <View style={[styles.twoCol, { marginTop: 14 }]}>
        <InputCard
          label="Fixed Charge (₹)"
          value={fixedStr}
          onChangeText={setFixedStr}
          maxLength={8}
          theme={theme}
          style={{ flex: 1 }}
        />
        <InputCard
          label="Tax (%)"
          value={taxStr}
          onChangeText={setTaxStr}
          maxLength={6}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      <SummaryCard
        lines={[
          { label: 'Units Used', value: formatNumber(result.unitsUsed, 0) },
          { label: 'Energy Charge', value: formatRupee(result.energyCharge) },
          { label: 'Fixed Charge', value: `+${formatRupee(result.fixedCharge)}` },
          { label: 'Tax Amount', value: `+${formatRupee(result.taxAmount)}` },
        ]}
        finalLabel="Total Bill"
        finalValue={formatRupee(result.totalBill)}
        badgeText={`Units: ${formatNumber(result.unitsUsed, 0)}`}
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
  },
});
