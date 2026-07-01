import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, formatUsd, User } from '@/src/api';
import { colors, radius, spacing } from '@/src/theme';
import { clearUserId, getUserId } from '@/src/session';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const id = await getUserId();
    if (!id) {
      router.replace('/');
      return;
    }
    try {
      const u = await api.getUser(id);
      setUser(u);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onLogout = async () => {
    await clearUserId();
    router.replace('/');
  };

  if (loading || !user) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxl }} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{user.avatar_initials}</Text>
          </View>
          <Text style={styles.name} testID="profile-name">{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.balancePill}>
            <Ionicons name="wallet-outline" size={14} color={colors.brand} />
            <Text style={styles.balancePillText}>{formatUsd(user.balance_cents)}</Text>
          </View>
        </View>

        <View style={styles.notice}>
          <Ionicons name="information-circle-outline" size={18} color={colors.brand} />
          <Text style={styles.noticeText}>
            This is a portfolio demo. No real bank, no real money — all balances and transactions are simulated.
          </Text>
        </View>

        <SectionGroup title="Account">
          <Row icon="shield-checkmark-outline" label="Security" value="Face ID (demo)" />
          <Row icon="notifications-outline" label="Notifications" value="On" />
          <Row icon="card-outline" label="Linked cards" value="0" />
        </SectionGroup>

        <SectionGroup title="Preferences">
          <Row icon="moon-outline" label="Appearance" value="Light" />
          <Row icon="language-outline" label="Language" value="English (US)" />
          <Row icon="cash-outline" label="Currency" value="USD" />
        </SectionGroup>

        <SectionGroup title="About">
          <Row icon="document-text-outline" label="Terms" />
          <Row icon="lock-closed-outline" label="Privacy" />
          <Row icon="information-circle-outline" label="Version" value="1.0.0 · Demo" />
        </SectionGroup>

        <Pressable style={styles.logout} onPress={onLogout} testID="profile-logout-button">
          <Ionicons name="log-out-outline" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: spacing.lg }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={18} color={colors.brand} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flex: 1 }} />
      {value && <Text style={styles.rowValue}>{value}</Text>}
      <Ionicons name="chevron-forward" size={16} color={colors.muted} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  loadingRoot: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.brandSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLargeText: { color: colors.onBrandSecondary, fontSize: 28, fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '700', color: colors.onSurface, marginTop: spacing.md },
  email: { fontSize: 13, color: colors.muted, marginTop: 2 },
  balancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandTertiary,
    borderColor: colors.brandSecondary,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  balancePillText: { color: colors.onBrandTertiary, fontWeight: '700', fontSize: 13 },
  notice: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.brandTertiary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.brandSecondary,
  },
  noticeText: { flex: 1, fontSize: 12, color: colors.onSurface, lineHeight: 18 },
  sectionTitle: {
    marginLeft: spacing.lg,
    marginBottom: spacing.sm,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
    gap: spacing.md,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brandTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, color: colors.onSurface, fontWeight: '500' },
  rowValue: { fontSize: 13, color: colors.muted, marginRight: 4 },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.xl,
    marginHorizontal: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 14 },
});
