import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemePalette } from '../theme/theme';
import {
  HistoryEntry,
  ModuleScreenProps,
  SavedModulePayload,
} from '../types/calculator';
import {
  calculateEqualBillTip,
  calculateWhoPaysWhom,
  EqualTipMode,
  formatRupee,
  parseNumericInput,
} from '../utils/calculations';
import {
  EditingBanner,
  InputCard,
  SummaryCard,
  SummaryLine,
} from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

interface PersonRow {
  id: string;
  name: string;
  paidStr: string;
}

export function BillSplitScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [mode, setMode] = useState<'who_pays' | 'equal_tip'>('who_pays');

  // Mode 1: Who Pays Whom (starts clean with 2 blank rows, zero default amounts)
  const [totalBillStr, setTotalBillStr] = useState('');
  const [people, setPeople] = useState<PersonRow[]>([
    { id: '1', name: '', paidStr: '' },
    { id: '2', name: '', paidStr: '' },
  ]);

  // Mode 2: Equal Bill Split & Tip
  const [eqBillStr, setEqBillStr] = useState('');
  const [tipInputStr, setTipInputStr] = useState('');
  const [tipMode, setTipMode] = useState<EqualTipMode>('total_amount');
  const [eqPeopleStr, setEqPeopleStr] = useState('');

  const isEditing = editingEntry?.editData?.tab === 'bill_split';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'bill_split') {
      const data = editingEntry.editData;
      setMode(data.mode);
      setTotalBillStr(data.totalBillStr);
      setPeople(
        data.people.length >= 2
          ? data.people
          : [
              { id: '1', name: '', paidStr: '' },
              { id: '2', name: '', paidStr: '' },
            ]
      );
      setEqBillStr(data.eqBillStr);
      setTipInputStr(data.tipInputStr);
      setTipMode(data.tipMode);
      setEqPeopleStr(data.eqPeopleStr);
    }
  }, [editingEntry]);

  const buildPayload = (
    activeMode: 'who_pays' | 'equal_tip'
  ): Extract<SavedModulePayload, { tab: 'bill_split' }> => ({
    tab: 'bill_split',
    mode: activeMode,
    totalBillStr,
    people,
    eqBillStr,
    tipInputStr,
    tipMode,
    eqPeopleStr,
  });

  const whoResult = useMemo(
    () =>
      calculateWhoPaysWhom(
        parseNumericInput(totalBillStr),
        people.map((p) => ({
          id: p.id,
          name: p.name,
          paid: parseNumericInput(p.paidStr),
        }))
      ),
    [totalBillStr, people]
  );

  const eqPeopleCount = Math.max(1, Math.floor(parseNumericInput(eqPeopleStr) || 1));
  const eqResult = useMemo(
    () =>
      calculateEqualBillTip(
        parseNumericInput(eqBillStr),
        parseNumericInput(tipInputStr),
        eqPeopleCount,
        tipMode
      ),
    [eqBillStr, tipInputStr, eqPeopleCount, tipMode]
  );

  const handlePeopleCountChange = (delta: number) => {
    triggerHaptic('light');
    setPeople((prev) => {
      if (delta < 0 && prev.length <= 2) return prev;
      if (delta > 0 && prev.length >= 20) return prev;
      if (delta < 0) return prev.slice(0, -1);
      return [
        ...prev,
        {
          id: `${Date.now()}_${prev.length + 1}`,
          name: '',
          paidStr: '',
        },
      ];
    });
  };

  const updatePerson = (id: string, field: 'name' | 'paidStr', val: string) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: val } : p))
    );
  };

  const handleSaveWho = () => {
    if (whoResult.bill <= 0) {
      Alert.alert('Enter Bill / Paid', 'Please enter Total Bill or Paid amounts.');
      return;
    }
    triggerHaptic('success');
    const summaryLine =
      whoResult.transfers.length > 0
        ? whoResult.transfers
            .map((t) => `${t.from} → ${t.to} ${formatRupee(t.amount, 0)}`)
            .join(', ')
        : 'All settled equally';
    const entryPayload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Bill Split',
      title: `Split ${formatRupee(whoResult.bill)} (${people.length} people)`,
      subtitle: summaryLine,
      finalValue: `${formatRupee(whoResult.eachShare)}/ea`,
      editData: buildPayload('who_pays'),
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, entryPayload);
      onClearEditing();
      Alert.alert('Updated', 'Saved Bill Split updated in History.');
    } else {
      onSaveHistory(entryPayload);
      Alert.alert('Saved', 'Bill Split saved to History.');
    }
  };

  const handleSaveEqual = () => {
    if (eqResult.bill <= 0) {
      Alert.alert('Enter Bill', 'Please enter Bill Amount first.');
      return;
    }
    triggerHaptic('success');
    const tipDesc =
      tipMode === 'total_amount'
        ? `${formatRupee(parseNumericInput(tipInputStr))} Total Tip`
        : `${formatRupee(parseNumericInput(tipInputStr))} Tip/person`;
    const entryPayload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Bill Split',
      title: `Bill ${formatRupee(eqResult.bill)} + ${tipDesc}`,
      subtitle: `Split among ${eqResult.people} people`,
      finalValue: `${formatRupee(eqResult.perPerson)}/ea`,
      editData: buildPayload('equal_tip'),
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, entryPayload);
      onClearEditing();
      Alert.alert('Updated', 'Saved Bill Split updated in History.');
    } else {
      onSaveHistory(entryPayload);
      Alert.alert('Saved', 'Bill & Tip Split saved to History.');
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
          label="Editing Saved Bill"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      {/* Mode Switcher */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            setMode('who_pays');
          }}
          style={[
            styles.modeBtn,
            {
              backgroundColor: mode === 'who_pays' ? theme.accent : theme.card,
              borderColor: mode === 'who_pays' ? theme.accent : theme.cardBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.modeText,
              { color: mode === 'who_pays' ? '#FFFFFF' : theme.textMuted },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            Who Pays Whom
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            triggerHaptic('light');
            setMode('equal_tip');
          }}
          style={[
            styles.modeBtn,
            {
              backgroundColor: mode === 'equal_tip' ? theme.accent : theme.card,
              borderColor: mode === 'equal_tip' ? theme.accent : theme.cardBorder,
            },
          ]}
        >
          <Text
            style={[
              styles.modeText,
              { color: mode === 'equal_tip' ? '#FFFFFF' : theme.textMuted },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            Equal & Tip Split
          </Text>
        </Pressable>
      </View>

      {mode === 'who_pays' ? (
        <>
          <View style={styles.twoCol}>
            <View
              style={[
                styles.peopleCard,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <Text style={[styles.label, { color: theme.textMuted }]}>People</Text>
              <View style={styles.stepperRow}>
                <Pressable
                  onPress={() => handlePeopleCountChange(-1)}
                  style={[styles.stepBtn, { backgroundColor: theme.inputBg }]}
                >
                  <Ionicons name="remove" size={18} color={theme.text} />
                </Pressable>
                <Text style={[styles.stepCount, { color: theme.text }]}>
                  {people.length}
                </Text>
                <Pressable
                  onPress={() => handlePeopleCountChange(1)}
                  style={[styles.stepBtn, { backgroundColor: theme.inputBg }]}
                >
                  <Ionicons name="add" size={18} color={theme.text} />
                </Pressable>
              </View>
            </View>

            <View
              style={[
                styles.totalBillCard,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <View style={styles.totalBillHeader}>
                <Text
                  style={[styles.label, { color: theme.textMuted, marginBottom: 0 }]}
                  numberOfLines={1}
                >
                  Total Bill (₹)
                </Text>
                {totalBillStr.trim().length > 0 ? (
                  <Pressable
                    onPress={() => {
                      triggerHaptic('light');
                      setTotalBillStr('');
                    }}
                    hitSlop={8}
                  >
                    <Text style={[styles.autoTag, { color: theme.accent }]}>
                      Auto ↺
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={[styles.autoTag, { color: theme.success }]}>
                    Auto
                  </Text>
                )}
              </View>
              <TextInput
                value={totalBillStr}
                onChangeText={setTotalBillStr}
                keyboardType="decimal-pad"
                placeholder={
                  whoResult.totalPaid > 0
                    ? `Auto: ${whoResult.totalPaid}`
                    : 'Auto'
                }
                placeholderTextColor={theme.textMuted}
                maxLength={12}
                selectTextOnFocus
                style={[
                  styles.totalBillInput,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.inputBorder,
                    color: theme.text,
                  },
                ]}
              />
            </View>
          </View>

          {/* Name & Paid List */}
          <View
            style={[
              styles.listCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <View style={styles.listHeader}>
              <Text style={[styles.listColTitle, { color: theme.textMuted }]}>
                Name
              </Text>
              <Text style={[styles.listColTitle, { color: theme.textMuted }]}>
                Paid (₹)
              </Text>
            </View>

            {people.map((person, idx) => (
              <View key={person.id} style={styles.personRow}>
                <TextInput
                  value={person.name}
                  onChangeText={(t) => updatePerson(person.id, 'name', t)}
                  placeholder={`Person ${idx + 1}`}
                  placeholderTextColor={theme.textMuted}
                  maxLength={20}
                  style={[
                    styles.nameInput,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                      color: theme.text,
                    },
                  ]}
                />
                <TextInput
                  value={person.paidStr}
                  onChangeText={(t) => updatePerson(person.id, 'paidStr', t)}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={theme.textMuted}
                  maxLength={10}
                  style={[
                    styles.paidInput,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                      color: theme.text,
                    },
                  ]}
                />
              </View>
            ))}
          </View>

          {/* Settlement Summary */}
          <View
            style={[
              styles.listCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <SummaryLine
              label={`Total Bill (${
                totalBillStr.trim().length > 0 && parseNumericInput(totalBillStr) > 0
                  ? 'Manual'
                  : 'Auto'
              })`}
              value={formatRupee(whoResult.bill)}
              theme={theme}
            />
            <SummaryLine
              label="Each Person Share"
              value={formatRupee(whoResult.eachShare)}
              theme={theme}
            />
            <SummaryLine
              label="Total Paid"
              value={formatRupee(whoResult.totalPaid)}
              theme={theme}
            />
            {parseNumericInput(totalBillStr) > 0 &&
            Math.abs(whoResult.bill - whoResult.totalPaid) > 0.01 ? (
              <SummaryLine
                label={
                  whoResult.bill > whoResult.totalPaid
                    ? 'Pending to Pay'
                    : 'Extra Paid'
                }
                value={formatRupee(
                  Math.abs(whoResult.bill - whoResult.totalPaid)
                )}
                theme={theme}
              />
            ) : null}

            <View style={[styles.divider, { backgroundColor: theme.divider }]} />

            <Text style={[styles.whoHeader, { color: theme.textMuted }]}>
              WHO PAYS WHOM
            </Text>

            {whoResult.bill <= 0 ? (
              <Text style={[styles.emptyHint, { color: theme.textMuted }]}>
                Enter Total Bill or Paid amounts to calculate settlements.
              </Text>
            ) : whoResult.transfers.length === 0 ? (
              <Text style={[styles.emptyHint, { color: theme.success }]}>
                Everyone paid their exact share!
              </Text>
            ) : (
              whoResult.transfers.map((tr, i) => (
                <View key={i} style={styles.transferRow}>
                  <Text
                    style={[styles.transferNames, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {tr.from} → {tr.to}
                  </Text>
                  <Text
                    style={[styles.transferAmt, { color: theme.text }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {formatRupee(tr.amount, 0)}
                  </Text>
                </View>
              ))
            )}

            <View style={styles.footerRow}>
              <View style={styles.pillWrap}>
                {whoResult.receivers.length > 0 ? (
                  <View style={[styles.greenPill, { backgroundColor: theme.success }]}>
                    <Text
                      style={styles.greenPillText}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.55}
                    >
                      {whoResult.receivers
                        .map((r) => `${r.name} gets back ${formatRupee(r.amount, 0)}`)
                        .join(' • ')}
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.greenPill, { backgroundColor: theme.success }]}>
                    <Text style={styles.greenPillText}>
                      {whoResult.bill > 0 ? 'Settled' : 'Share: ₹0.00'}
                    </Text>
                  </View>
                )}
              </View>

              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  handleSaveWho();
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
        </>
      ) : (
        <>
          <InputCard
            label="Bill Amount (₹)"
            value={eqBillStr}
            onChangeText={setEqBillStr}
            theme={theme}
          />

          {/* Tip Option: Total Bill Tip (₹) vs Per Person Tip (₹) */}
          <View style={[styles.modeRow, { marginTop: 14, marginBottom: 0 }]}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                setTipMode('total_amount');
              }}
              style={[
                styles.modeBtn,
                {
                  backgroundColor:
                    tipMode === 'total_amount' ? theme.accent : theme.card,
                  borderColor:
                    tipMode === 'total_amount' ? theme.accent : theme.cardBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  {
                    color:
                      tipMode === 'total_amount' ? '#FFFFFF' : theme.textMuted,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                Total Bill Tip (₹)
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic('light');
                setTipMode('per_person_amount');
              }}
              style={[
                styles.modeBtn,
                {
                  backgroundColor:
                    tipMode === 'per_person_amount' ? theme.accent : theme.card,
                  borderColor:
                    tipMode === 'per_person_amount'
                      ? theme.accent
                      : theme.cardBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  {
                    color:
                      tipMode === 'per_person_amount'
                        ? '#FFFFFF'
                        : theme.textMuted,
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                Per Person Tip (₹)
              </Text>
            </Pressable>
          </View>

          <View style={[styles.twoCol, { marginTop: 14 }]}>
            <InputCard
              label={
                tipMode === 'total_amount'
                  ? 'Total Bill Tip (₹)'
                  : 'Per Person Tip (₹)'
              }
              value={tipInputStr}
              onChangeText={setTipInputStr}
              maxLength={8}
              theme={theme}
              style={{ flex: 1 }}
            />
            <InputCard
              label="People"
              value={eqPeopleStr}
              onChangeText={setEqPeopleStr}
              placeholder="1"
              maxLength={3}
              theme={theme}
              style={{ flex: 1 }}
            />
          </View>

          <SummaryCard
            lines={[
              { label: 'Bill', value: formatRupee(eqResult.bill) },
              { label: 'Total Tip', value: `+${formatRupee(eqResult.totalTip)}` },
              {
                label: 'Tip / Person',
                value: `+${formatRupee(eqResult.tipPerPerson)}`,
              },
              { label: 'Total Bill', value: formatRupee(eqResult.total) },
            ]}
            finalLabel="Per Person"
            finalValue={formatRupee(eqResult.perPerson)}
            badgeText={`Split by ${eqResult.people}`}
            onSave={handleSaveEqual}
            saveLabel={isEditing ? 'Update' : 'Save'}
            theme={theme}
          />
        </>
      )}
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
  peopleCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    minWidth: 0,
  },
  totalBillCard: {
    flex: 1.25,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    minWidth: 0,
  },
  totalBillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 6,
  },
  autoTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  totalBillInput: {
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
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    includeFontPadding: false,
  },
  stepperRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stepBtn: {
    width: 36,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCount: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  listCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  listColTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  personRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  nameInput: {
    flex: 1.3,
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  paidInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  whoHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 13,
    marginBottom: 14,
  },
  transferRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  transferNames: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  transferAmt: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  pillWrap: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
  },
  greenPill: {
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  greenPillText: {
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

