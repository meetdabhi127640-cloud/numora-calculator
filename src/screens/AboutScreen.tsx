import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemePalette } from '../theme/theme';



const TEAM_MEMBERS = [
  {
    name: 'Dabhi Meet',
    erNo: '92400527194',
    initials: 'DM',   
  },
  {
    name: 'Raj Kadecha',
    erNo: '92400527189',
    initials: 'RK',
  },
];

export function AboutScreen({ theme }: { theme: ThemePalette }) {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* App Brand Card */}
      <View
        style={[
          styles.brandCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          resizeMode="cover"
        />
        <Text style={[styles.appName, { color: theme.text }]}>
          Numora Calculator
        </Text>
        <Text style={[styles.appVersion, { color: theme.textMuted }]}>
          Version 1.0.0
        </Text>
      </View>

      {/* Team / Developers Card */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Ionicons name="people-outline" size={18} color={theme.accent} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Developed By
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.divider }]} />

        {TEAM_MEMBERS.map((member, index) => (
          <View
            key={member.erNo}
            style={[
              styles.memberRow,
              {
                backgroundColor: theme.inputBg,
                borderColor: theme.inputBorder,
                marginTop: index === 0 ? 0 : 12,
              },
            ]}
          >
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.accentSoft, borderColor: theme.accent },
              ]}
            >
              <Text style={[styles.avatarText, { color: theme.accent }]}>
                {member.initials}
              </Text>
            </View>

            <View style={styles.memberInfo}>
              <Text style={[styles.memberName, { color: theme.text }]}>
                {member.name}
              </Text>
              <View style={styles.erRow}>
                <Text style={[styles.erLabel, { color: theme.textMuted }]}>
                  E.R. No.:
                </Text>
                <Text style={[styles.erValue, { color: theme.accent }]}>
                  {member.erNo}
                </Text>
              </View>
            </View>
          </View>
        ))}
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
  brandCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 20,
    marginBottom: 12,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  appVersion: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginTop: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 14,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
  },
  memberInfo: {
    flex: 1,
    minWidth: 0,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
  },
  erRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  erLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  erValue: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
