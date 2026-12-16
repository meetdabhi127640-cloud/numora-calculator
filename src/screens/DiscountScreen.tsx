import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateSimpleDiscount,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryCard } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function DiscountScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [priceStr, setPriceStr] = useState('');
  const [discountStr, setDiscountStr] = useState('');
  const [taxStr, setTaxStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'discount';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'discount') {
      setPriceStr(editingEntry.editData.priceStr);
      setDiscountStr(editingEntry.editData.discountStr);
      setTaxStr(editingEntry.editData.taxStr);
    }
  }, [editingEntry]);

  const result = useMemo(
    () =>
      calculateSimpleDiscount(
        parseNumericInput(priceStr),
        parseNumericInput(discountStr),
        parseNumericInput(taxStr)
      ),
    [priceStr, discountStr, taxStr]
  );

  const handleSave = () => {
    if (result.originalPrice <= 0) {
      Alert.alert('Enter Price', 'Please enter an Original Price first.');
      return;
    }
    triggerHaptic('success');
    const dPct = parseNumericInput(discountStr);
    const tPct = parseNumericInput(taxStr);
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Discount',
      title: `Price ${formatRupee(result.originalPrice)} • ${dPct}% off`,
      subtitle: `Tax ${tPct}% • You save ${formatRupee(result.youSave)}`,
      finalValue: formatRupee(result.finalPrice),
      editData: {
        tab: 'discount',
        priceStr,
        discountStr,
        taxStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'Discount calculation updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'Discount calculation saved to History.');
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
          label="Editing Saved Discount"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <InputCard
        label="Original Price (₹)"
        value={priceStr}
        onChangeText={setPriceStr}
        theme={theme}
      />

      <View style={styles.twoCol}>
        <InputCard
          label="Discount (%)"
          value={discountStr}
          onChangeText={setDiscountStr}
          maxLength={6}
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
          { label: 'Original Price', value: formatRupee(result.originalPrice) },
          {
            label: 'Discount Amount',
            value: `-${formatRupee(result.discountAmount)}`,
          },
          { label: 'Tax Amount', value: `+${formatRupee(result.taxAmount)}` },
        ]}
        finalLabel="Final Price"
        finalValue={formatRupee(result.finalPrice)}
        badgeText={`You save ${formatRupee(result.youSave)}`}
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
