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
import { HistoryEntry, ModuleScreenProps } from '../types/calculator';
import {
  calculateAgeDetails,
  formatDateInputMask,
  formatNumber,
  parseDateDMY,
  validateDateDMYInput,
} from '../utils/calculations';
import { EditingBanner, SummaryLine } from '../components/QuickComponents';
import { triggerHaptic } from '../utils/feedback';

function formatDateObj(dt: Date): string {
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function AgeScreen({
  theme,
  onSaveHistory,
  onUpdateHistory,
  editingEntry,
  onClearEditing,
}: ModuleScreenProps) {
  const [dobStr, setDobStr] = useState('');
  const [asOfStr, setAsOfStr] = useState('');
  const [dobTouched, setDobTouched] = useState(false);
  const [asOfTouched, setAsOfTouched] = useState(false);

  const isEditing = editingEntry?.editData?.tab === 'age';

  useEffect(() => {
    if (editingEntry?.editData?.tab === 'age') {
      setDobStr(editingEntry.editData.dobStr);
      setAsOfStr(editingEntry.editData.asOfStr);
      setDobTouched(false);
      setAsOfTouched(false);
    }
  }, [editingEntry]);

  const dobFormatError = useMemo(
    () => validateDateDMYInput(dobStr, dobTouched),
    [dobStr, dobTouched]
  );
  const asOfFormatError = useMemo(
    () => validateDateDMYInput(asOfStr, asOfTouched),
    [asOfStr, asOfTouched]
  );

  const parsedDob = useMemo(
    () => (dobFormatError ? null : parseDateDMY(dobStr)),
    [dobStr, dobFormatError]
  );
  const parsedAsOf = useMemo(() => {
    if (!asOfStr.trim()) return new Date();
    return asOfFormatError ? null : parseDateDMY(asOfStr);
  }, [asOfStr, asOfFormatError]);

  const age = useMemo(() => {
    if (!parsedDob || !parsedAsOf) return null;
    return calculateAgeDetails(parsedDob, parsedAsOf);
  }, [parsedDob, parsedAsOf]);

  const rangeInvalid = parsedDob !== null && parsedAsOf !== null && age === null;
  const dobError =
    dobFormatError ||
    (rangeInvalid && !asOfStr.trim()
      ? 'Invalid Date (cannot be in the future)'
      : null);
  const asOfError =
    asOfFormatError ||
    (rangeInvalid && asOfStr.trim().length > 0
      ? 'Invalid Date (must be on or after Date of Birth)'
      : null);

  const isInvalid = Boolean(dobError || asOfError);

  const handleSave = () => {
    setDobTouched(true);
    if (asOfStr.trim().length > 0) {
      setAsOfTouched(true);
    }

    const latestDobError =
      validateDateDMYInput(dobStr, true) ||
      (rangeInvalid && !asOfStr.trim()
        ? 'Invalid Date (cannot be in the future)'
        : null);
    const latestAsOfError =
      validateDateDMYInput(asOfStr, true) ||
      (rangeInvalid && asOfStr.trim().length > 0
        ? 'Invalid Date (must be on or after Date of Birth)'
        : null);

    if (!age || latestDobError || latestAsOfError) {
      Alert.alert(
        latestDobError || latestAsOfError ? 'Invalid Date' : 'Enter Valid Date',
        latestDobError ||
          latestAsOfError ||
          'Please enter Date of Birth in DD/MM/YYYY format.'
      );
      return;
    }
    triggerHaptic('success');
    const payload: Omit<HistoryEntry, 'id' | 'createdAt'> = {
      type: 'Age',
      title: `DOB ${dobStr}`,
      subtitle: `${age.months} months • ${age.days} days (${formatNumber(
        age.totalDays,
        0
      )} days)`,
      finalValue: `${age.years} yrs`,
      editData: {
        tab: 'age',
        dobStr,
        asOfStr,
      },
    };
    if (isEditing && editingEntry) {
      onUpdateHistory(editingEntry.id, payload);
      onClearEditing();
      Alert.alert('Updated', 'Age calculation updated in History.');
    } else {
      onSaveHistory(payload);
      Alert.alert('Saved', 'Age calculation saved to History.');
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
          label="Editing Saved Age"
          onCancel={onClearEditing}
          theme={theme}
        />
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <Text style={[styles.label, { color: theme.textMuted }]}>
          Date of Birth (DD/MM/YYYY)
        </Text>
        <TextInput
          value={dobStr}
          onChangeText={(t) => {
            const masked = formatDateInputMask(t);
            setDobStr(masked);
            if (!masked) setDobTouched(false);
          }}
          onFocus={() => setDobTouched(false)}
          onBlur={() => {
            if (dobStr.trim().length > 0) setDobTouched(true);
          }}
          keyboardType="number-pad"
          placeholder="DD/MM/YYYY"
          placeholderTextColor={theme.textMuted}
          maxLength={10}
          style={[
            styles.inputBox,
            {
              backgroundColor: theme.inputBg,
              borderColor: dobError ? theme.danger : theme.inputBorder,
              color: theme.text,
            },
          ]}
        />
        {dobError ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle-outline" size={14} color={theme.danger} />
            <Text style={[styles.errorText, { color: theme.danger }]}>
              {dobError}
            </Text>
          </View>
        ) : null}

        <View style={styles.asOfHeader}>
          <Text style={[styles.label, { color: theme.textMuted, marginBottom: 0 }]}>
            Age on Date (optional)
          </Text>
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setAsOfStr(formatDateObj(new Date()));
              setAsOfTouched(false);
            }}
            hitSlop={8}
          >
            <Text style={[styles.todayBtn, { color: theme.accent }]}>Use Today</Text>
          </Pressable>
        </View>
        <TextInput
          value={asOfStr}
          onChangeText={(t) => {
            const masked = formatDateInputMask(t);
            setAsOfStr(masked);
            if (!masked) setAsOfTouched(false);
          }}
          onFocus={() => setAsOfTouched(false)}
          onBlur={() => {
            if (asOfStr.trim().length > 0) setAsOfTouched(true);
          }}
          keyboardType="number-pad"
          placeholder={`Today (${formatDateObj(new Date())})`}
          placeholderTextColor={theme.textMuted}
          maxLength={10}
          style={[
            styles.inputBox,
            {
              backgroundColor: theme.inputBg,
              borderColor: asOfError ? theme.danger : theme.inputBorder,
              color: theme.text,
              marginTop: 8,
            },
          ]}
        />
        {asOfError ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle-outline" size={14} color={theme.danger} />
            <Text style={[styles.errorText, { color: theme.danger }]}>
              {asOfError}
            </Text>
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.summaryCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <Text style={[styles.overline, { color: theme.textMuted }]}>Your age</Text>
        <Text
          style={[
            styles.ageMain,
            { color: isInvalid ? theme.danger : theme.accent },
          ]}
        >
          {isInvalid
            ? 'Invalid Date'
            : age
            ? `${age.years} years`
            : '0 years'}
        </Text>
        <Text
          style={[
            styles.ageSub,
            { color: isInvalid ? theme.danger : theme.textMuted },
          ]}
        >
          {isInvalid
            ? dobError && asOfError
              ? 'Please fix invalid dates above'
              : dobError || asOfError
            : age
            ? `${age.months} months • ${age.days} days`
            : 'Enter DD/MM/YYYY above'}
        </Text>

        <View style={[styles.divider, { backgroundColor: theme.divider }]} />

        <SummaryLine
          label="Total days"
          value={isInvalid ? '—' : age ? formatNumber(age.totalDays, 0) : '0'}
          theme={theme}
        />
        <SummaryLine
          label="Next birthday in"
          value={isInvalid ? '—' : age ? `${age.nextBirthdayDays} days` : '0 days'}
          theme={theme}
        />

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
            {isEditing ? 'Update History' : 'Save to History'}
          </Text>
        </Pressable>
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    includeFontPadding: false,
  },
  asOfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  todayBtn: {
    fontSize: 12,
    fontWeight: '700',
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
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 1,
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginTop: 14,
  },
  overline: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  ageMain: {
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 4,
  },
  ageSub: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  saveBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
