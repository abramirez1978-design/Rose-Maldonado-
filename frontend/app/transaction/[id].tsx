import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, formatDate, formatUsd, Transaction } from '@/src/api';
import { colors, radius, spacing, shadow } from '@/src/theme';

export default function TransactionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!id) return;
      try {
        const t = await api.getTransaction(id);
        setTxn(t);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading || !txn) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  const isReceived = txn.direction === 'received';
  const sign = isReceived ? '+' : '−';

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} testID="txn-back-button">
          <Ionicons name="chevron-back" size={26} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.title}>Details</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{txn.counterparty_initials}</Text>
          </View>
          <Text style={styles.counterparty} testID="txn-counterparty">{txn.counterparty_name}</Text>
          <Text style={styles.handle}>{txn.counterparty_handle}</Text>
          <Text style={[styles.amount, { color: isReceived ? colors.success : colors.onSurface }]}
                testID="txn-amount">
            {sign}{formatUsd(txn.amount_cents)}
          </Text>
          <View style={[styles.statusPill, txn.status === 'completed' ? styles.pillOk : styles.pillWarn]}>
            <Ionicons
              name={txn.status === 'completed' ? 'checkmark-circle' : 'time-outline'}
              size={12}
              color={txn.status === 'completed' ? colors.success : colors.warning}
            />
            <Text style={styles.statusText}>{txn.status === 'completed' ? 'Completed' : 'Pending'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Row label="Type" value={isReceived ? 'Received' : 'Sent'} />
          <Divider />
          <Row label="Category" value={txn.category} />
          <Divider />
          <Row label="Date" value={formatDate(txn.created_at)} />
          <Divider />
          <Row label="Reference" value={txn.id.slice(0, 8).toUpperCase()} mono />
          {txn.note ? (
            <>
              <Divider />
              <Row label="Note" value={txn.note} />
            </>
          ) : null}
        </View>

        <View style={styles.footerNote}>
          <Ionicons name="leaf" size={14} color={colors.brand} />
          <Text style={styles.footerNoteText}>This is a portfolio demo transaction — no real money moved.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, mono && { fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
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
  hero: { alignItems: 'center', paddingVertical: spacing.lg },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.brandSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { color: colors.onBrandSecondary, fontWeight: '800', fontSize: 24 },
  counterparty: { fontSize: 18, fontWeight: '700', color: colors.onSurface },
  handle: { fontSize: 13, color: colors.muted, marginTop: 2 },
  amount: { fontSize: 40, fontWeight: '800', marginTop: spacing.md, fontVariant: ['tabular-nums'] },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  pillOk: { backgroundColor: 'rgba(76,217,100,0.2)' },
  pillWarn: { backgroundColor: 'rgba(255,184,74,0.2)' },
  statusText: { fontSize: 12, fontWeight: '600', color: colors.onSurface },
  card: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  rowLabel: { fontSize: 13, color: colors.muted },
  rowValue: { fontSize: 14, color: colors.onSurface, fontWeight: '600' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.divider, marginHorizontal: spacing.md },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerNoteText: { color: colors.muted, fontSize: 12 },
});
