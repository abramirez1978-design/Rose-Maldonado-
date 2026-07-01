import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Transaction, formatUsd, formatDate } from '@/src/api';
import { colors, radius, spacing } from '@/src/theme';

export default function TransactionRow({
  txn,
  onPress,
}: {
  txn: Transaction;
  onPress?: () => void;
}) {
  const isReceived = txn.direction === 'received';
  const sign = isReceived ? '+' : '−';
  const amountColor = isReceived ? colors.success : colors.onSurface;
  return (
    <Pressable
      testID={`transaction-row-${txn.id}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceTertiary }]}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{txn.counterparty_initials}</Text>
      </View>
      <View style={styles.middle}>
        <Text style={styles.name} numberOfLines={1}>{txn.counterparty_name}</Text>
        <View style={styles.metaRow}>
          <Ionicons
            name={isReceived ? 'arrow-down' : 'arrow-up'}
            size={11}
            color={colors.muted}
          />
          <Text style={styles.meta} numberOfLines={1}>
            {txn.category} · {formatDate(txn.created_at)}
          </Text>
        </View>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {sign}
        {formatUsd(txn.amount_cents)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    minHeight: 56,
    gap: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brandTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.brandSecondary,
  },
  avatarText: { color: colors.onBrandTertiary, fontWeight: '700', fontSize: 13 },
  middle: { flex: 1, minWidth: 0 },
  name: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  meta: { fontSize: 12, color: colors.muted, flexShrink: 1 },
  amount: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
