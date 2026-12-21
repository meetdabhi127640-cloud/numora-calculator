import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemePalette } from '../theme/theme';
import { HistoryEntry } from '../types/calculator';
import { copyToClipboard, triggerHaptic } from '../utils/feedback';




export function HistoryScreen({
  theme,
  history,
  onDeleteItem,
  onClearAll,
  onEditItem,
}: {
  theme: ThemePalette;
  history: HistoryEntry[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onEditItem: (entry: HistoryEntry) => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {history.length > 0 ? (
        <View style={styles.topRow}>
          <Text style={[styles.countText, { color: theme.textMuted }]}>
            Saved ({history.length})
          </Text>
          <Pressable
            onPress={() =>
              Alert.alert('Clear History?', 'Delete all saved calculations?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear All', style: 'destructive', onPress: onClearAll },
              ])
            }
          >
            <Text style={[styles.clearText, { color: theme.danger }]}>
              Clear All
            </Text>
          </Pressable>
        </View>
      ) : null}

      {history.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
        >
          <Ionicons name="time-outline" size={40} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            No History Yet
          </Text>
          <Text style={[styles.emptySub, { color: theme.textMuted }]}>
            Calculate Discount, GST, or EMI and tap Save to view it here.
          </Text>
        </View>
      ) : (
        history.map((item) => (
          <View
            key={item.id}
            style={[
              styles.itemCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <View style={styles.itemHeader}>
              <View style={[styles.badge, { backgroundColor: theme.accentSoft }]}>
                <Text style={[styles.badgeText, { color: theme.accent }]}>
                  {item.type}
                </Text>
              </View>
              <Text style={[styles.dateText, { color: theme.textMuted }]}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>

            <View style={styles.itemBody}>
              <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
                <Text style={[styles.itemTitle, { color: theme.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.itemSub, { color: theme.textMuted }]}>
                  {item.subtitle}
                </Text>
              </View>
              <Text
                style={[styles.itemFinal, { color: theme.accent }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.55}
              >
                {item.finalValue}
              </Text>
            </View>

            <View style={styles.actionsRow}>
              {item.editData ? (
                <Pressable
                  onPress={() => {
                    triggerHaptic('light');
                    onEditItem(item);
                  }}
                  style={[styles.actionBtn, { backgroundColor: theme.accentSoft }]}
                >
                  <Ionicons name="create-outline" size={14} color={theme.accent} />
                  <Text style={[styles.actionText, { color: theme.accent }]}>
                    Edit
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() =>
                  copyToClipboard(
                    `${item.type}: ${item.title}\nResult: ${item.finalValue}`
                  )
                }
                style={[styles.actionBtn, { backgroundColor: theme.inputBg }]}
              >
                <Ionicons name="copy-outline" size={14} color={theme.textMuted} />
                <Text style={[styles.actionText, { color: theme.textMuted }]}>
                  Copy
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  onDeleteItem(item.id);
                }}
                style={[styles.actionBtn, { backgroundColor: theme.inputBg }]}
              >
                <Ionicons name="trash-outline" size={14} color={theme.danger} />
                <Text style={[styles.actionText, { color: theme.danger }]}>
                  Delete
                </Text>
              </Pressable>
            </View>
          </View>
        ))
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  itemCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11,
  },
  itemBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 3,
  },
  itemFinal: {
    flexShrink: 1,
    maxWidth: '46%',
    textAlign: 'right',
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
