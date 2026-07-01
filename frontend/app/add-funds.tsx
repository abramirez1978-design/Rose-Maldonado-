import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { api, formatUsd, User } from '@/src/api';
import { colors, radius, spacing } from '@/src/theme';
import { getUserId } from '@/src/session';

const PRESETS = [10000, 25000, 50000, 100000, 250000, 500000];

export default function AddFundsScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [amount, setAmount] = useState<number>(50000);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      const id = await getUserId();
      if (!id) return router.replace('/');
      const u = await api.getUser(id);
      setUser(u);
    })();
  }, [router]);

  const onTopUp = async () => {
    if (!user) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await api.addFunds(user.id, amount);
      setUser(updated);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccess(true);
    } catch (e: any) {
      setError(e?.message || 'Top-up failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (success) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={44} color={colors.onBrand} />
          </View>
          <Text style={styles.successTitle}>Funds added</Text>
          <Text style={styles.successAmount}>+{formatUsd(amount)}</Text>
          <Text style={styles.successSub}>New balance {formatUsd(user.balance_cents)}</Text>
          <Pressable
            testID="add-funds-done-button"
            onPress={() => router.replace('/(tabs)/home')}
            style={[styles.cta, { marginTop: spacing.xl }]}
          >
            <Text style={styles.ctaText}>Done</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()} testID="add-funds-back-button">
          <Ionicons name="chevron-back" size={26} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.title}>Add funds</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}>
        <View style={styles.notice}>
          <Ionicons name="leaf" size={16} color={colors.brand} />
          <Text style={styles.noticeText}>Demo top-up · no real money is moved.</Text>
        </View>

        <Text style={styles.label}>Choose an amount</Text>
        <View style={styles.grid}>
          {PRESETS.map((p) => {
            const active = amount === p;
            return (
              <Pressable
                key={p}
                testID={`preset-${p}`}
                onPress={() => setAmount(p)}
                style={[styles.presetCard, active && styles.presetCardActive]}
              >
                <Text style={[styles.presetAmount, active && { color: colors.onBrand }]}>
                  {formatUsd(p)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>Current balance</Text>
          <Text style={styles.summaryValue}>{formatUsd(user.balance_cents)}</Text>
        </View>
        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>After top-up</Text>
          <Text style={[styles.summaryValue, { color: colors.brand }]}>
            {formatUsd(user.balance_cents + amount)}
          </Text>
        </View>
        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          testID="add-funds-confirm-button"
          onPress={onTopUp}
          disabled={submitting}
          style={styles.cta}
        >
          {submitting ? <ActivityIndicator color={colors.onBrand} /> : (
            <Text style={styles.ctaText}>Add {formatUsd(amount)}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  loadingRoot: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.onSurface },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.brandTertiary,
    borderColor: colors.brandSecondary,
    borderWidth: 1,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  noticeText: { color: colors.onSurface, fontSize: 13 },
  label: { fontSize: 13, color: colors.muted, fontWeight: '600', marginBottom: spacing.sm, letterSpacing: 0.4, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  presetCard: {
    flexBasis: '31%',
    flexGrow: 1,
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  presetCardActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  presetAmount: { fontSize: 15, fontWeight: '700', color: colors.onSurface, fontVariant: ['tabular-nums'] },
  summary: {
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  summaryLabel: { color: colors.muted, fontSize: 13 },
  summaryValue: { color: colors.onSurface, fontWeight: '700', fontVariant: ['tabular-nums'] },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, paddingTop: spacing.sm },
  cta: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: { color: colors.onBrand, fontWeight: '700', fontSize: 16 },
  error: { color: colors.error, textAlign: 'center', marginTop: spacing.md },
  successWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  successCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successTitle: { fontSize: 22, fontWeight: '800', color: colors.onSurface },
  successAmount: { fontSize: 36, fontWeight: '800', color: colors.brand, marginTop: 4, fontVariant: ['tabular-nums'] },
  successSub: { fontSize: 14, color: colors.muted, marginTop: 4 },
});
