import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateGst,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import { EditingBanner, InputCard, SummaryCard } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

export function GstScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [amountStr, setAmountStr] = useState('');
  const [gstRateStr, setGstRateStr] = useState('');
  const [isInclusive, setIsInclusive] = useState(false);

  const isEditing = editingEntry?.editData?.tab === 'gst';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'gst') {
      setAmountStr(editingEntry.editData.amountStr);
      setGstRateStr(editingEntry.editData.gstRateStr);
      setIsInclusive(editingEntry.editData.isInclusive);
    }
  }, [editingEntry]);

  const result = useMemo(
    () =>
      calculateGst(
        parseNumericInput(amountStr),
        parseNumericInput(gstRateStr),
        isInclusive
      ),
    [amountStr, gstRateStr, isInclusive]
  );

  const handleSave = () => {
    const amt = parseNumericInput(amountStr);
    if (amt <= 0) {
      Alert.alert('Enter Amount', 'Please enter an Amount first.');
      return;
    }
    triggerHaptic('success');
    const rate = parseNumericInput(gstRateStr);
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'GST',
      title: `${formatRupee(amt)} • ${rate}% GST (${
        isInclusive ? 'Inclusive' : 'Exclusive'
      })`,
      subtitle: `GST ${formatRupee(result.totalTax)} (CGST + SGST)`,
      finalValue: formatRupee(
        isInclusive ? result.netAmount : result.grossTotal
      ),
      editData: {
        tab: 'gst',
        amountStr,
        gstRateStr,
        isInclusive,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'GST calculation updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'GST calculation saved to History.');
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
          label="Editing Saved GST"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      {/* Simple Exclusive / Inclusive Switch */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            setIsInclusive(false);
          }}
          style={[
            styles.modeBtn,
            {
              backgroundColor: !isInclusive ? theme.accent : theme.card,
              borderColor: !isInclusive ? theme.accent : theme.cardBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.modeText,
              { color: !isInclusive ? '#FFFFFF' : theme.textMuted },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            Add GST (Excl.)
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            triggerHaptic('light');
            setIsInclusive(true);
          }}
          style={[
            styles.modeBtn,
            {
              backgroundColor: isInclusive ? theme.accent : theme.card,
              borderColor: isInclusive ? theme.accent : theme.cardBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.modeText,
              { color: isInclusive ? '#FFFFFF' : theme.textMuted },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            Remove GST (Incl.)
          </Text>
        </Pressable>
      </View>

      <View style={styles.twoCol}>
        <InputCard
          label="Amount (₹)"
          value={amountStr}
          onChangeText={setAmountStr}
          theme={theme}
          style={{ flex: 1.3 }}
        />
        <InputCard
          label="GST (%)"
          value={gstRateStr}
          onChangeText={setGstRateStr}
          maxLength={6}
          theme={theme}
          style={{ flex: 1 }}
        />
      </View>

      <SummaryCard
        lines={[
          { label: 'Net Amount', value: formatRupee(result.netAmount) },
          { label: 'CGST (50%)', value: `+${formatRupee(result.cgst)}` },
          { label: 'SGST (50%)', value: `+${formatRupee(result.sgst)}` },
        ]}
        finalLabel={isInclusive ? 'Base Amount' : 'Total Amount'}
        finalValue={formatRupee(
          isInclusive ? result.netAmount : result.grossTotal
        )}
        badgeText={`Total GST ${formatRupee(result.totalTax)}`}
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
  modeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  modeBtn: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 8,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
});
