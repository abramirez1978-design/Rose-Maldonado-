import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { api, Contact, formatUsd, User } from '@/src/api';
import { colors, radius, spacing, shadow } from '@/src/theme';
import { getUserId } from '@/src/session';

type Step = 'recipient' | 'amount' | 'confirm' | 'success';

export default function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const isRequest = params.mode === 'request';

  const [step, setStep] = useState<Step>('recipient');
  const [user, setUser] = useState<User | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [search, setSearch] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const id = await getUserId();
      if (!id) return router.replace('/');
      const [u, cs] = await Promise.all([api.getUser(id), api.getContacts()]);
      setUser(u);
      setContacts(cs);
    })();
  }, [router]);

  const cents = Math.round(parseFloat(amount || '0') * 100);

  const filtered = contacts.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.handle.toLowerCase().includes(search.toLowerCase())
  );

  const canProceedAmount = cents > 0 && (isRequest || (user && cents <= user.balance_cents));

  const onKey = (k: string) => {
    Haptics.selectionAsync();
    if (k === 'del') {
      setAmount((a) => a.slice(0, -1));
      return;
    }
    if (k === '.') {
      if (amount.includes('.')) return;
      setAmount((a) => (a === '' ? '0.' : a + '.'));
      return;
    }
    // digit
    if (amount.includes('.')) {
      const [, dec] = amount.split('.');
      if (dec && dec.length >= 2) return;
    }
    setAmount((a) => (a === '0' ? k : a + k));
  };

  const onConfirm = async () => {
    if (!user || !selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.createTransaction({
        user_id: user.id,
        counterparty_name: selected.name,
        counterparty_handle: selected.handle,
        counterparty_initials: selected.initials,
        amount_cents: cents,
        direction: isRequest ? 'received' : 'sent',
        category: 'Friends',
        note,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep('success');
    } catch (e: any) {
      setError(e?.message || 'Transaction failed');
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

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => (step === 'recipient' || step === 'success' ? router.back() : setStep(prevStep(step)))}
          hitSlop={12}
          testID="send-back-button"
        >
          <Ionicons name="chevron-back" size={26} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.title}>
          {step === 'success' ? (isRequest ? 'Requested' : 'Sent') : isRequest ? 'Request money' : 'Send money'}
        </Text>
        <View style={{ width: 26 }} />
      </View>

      {step !== 'success' && <StepDots step={step} />}

      {/* Steps */}
      {step === 'recipient' && (
        <View style={{ flex: 1 }}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput
              testID="send-search-input"
              value={search}
              onChangeText={setSearch}
              placeholder="Search name or handle"
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
            />
          </View>
          <Text style={styles.sectionLabel}>Recent contacts</Text>
          <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}>
            {filtered.map((c) => (
              <Pressable
                key={c.id}
                testID={`contact-${c.handle.replace('@', '')}`}
                style={styles.contactRow}
                onPress={() => {
                  setSelected(c);
                  setStep('amount');
                }}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{c.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactName}>{c.name}</Text>
                  <Text style={styles.contactHandle}>{c.handle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {step === 'amount' && selected && (
        <View style={{ flex: 1 }}>
          <View style={styles.amountHeader}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarLargeText}>{selected.initials}</Text>
            </View>
            <Text style={styles.amountRecipient}>{isRequest ? 'From' : 'To'} {selected.name}</Text>
            <Text style={styles.amountValue} testID="send-amount-value">
              {formatUsd(cents)}
            </Text>
            <Text style={styles.balanceHint}>
              Balance {formatUsd(user.balance_cents)}
            </Text>
            {!isRequest && cents > user.balance_cents && (
              <Text style={styles.warn}>Insufficient demo balance</Text>
            )}
          </View>
          <TextInput
            testID="send-note-input"
            value={note}
            onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor={colors.muted}
            style={styles.noteInput}
          />
          <Keypad onKey={onKey} />
          <View style={styles.footerBtn}>
            <Pressable
              testID="send-review-button"
              disabled={!canProceedAmount}
              onPress={() => setStep('confirm')}
              style={[styles.primaryBtn, !canProceedAmount && { opacity: 0.4 }]}
            >
              <Text style={styles.primaryBtnText}>Review</Text>
            </Pressable>
          </View>
        </View>
      )}

      {step === 'confirm' && selected && (
        <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
          <Text style={styles.confirmTitle}>Confirm {isRequest ? 'request' : 'transfer'}</Text>
          <View style={styles.summaryCard}>
            <SummaryRow label={isRequest ? 'From' : 'To'} value={selected.name} sub={selected.handle} />
            <View style={styles.divider} />
            <SummaryRow label="Amount" value={formatUsd(cents)} />
            <View style={styles.divider} />
            <SummaryRow label="Fee" value="Free · demo" />
            <View style={styles.divider} />
            <SummaryRow label="Total" value={formatUsd(cents)} strong />
            {note ? (
              <>
                <View style={styles.divider} />
                <SummaryRow label="Note" value={note} />
              </>
            ) : null}
          </View>
          <Text style={styles.demoNote}>
            This is a demo transaction. No real money will be moved. Data is stored locally to simulate a wallet.
          </Text>
          {error && <Text style={styles.error}>{error}</Text>}
          <Pressable
            testID="send-confirm-button"
            onPress={onConfirm}
            disabled={submitting}
            style={[styles.primaryBtn, { marginTop: spacing.xl }]}
          >
            {submitting ? <ActivityIndicator color={colors.onBrand} /> : (
              <Text style={styles.primaryBtnText}>{isRequest ? 'Confirm request' : 'Confirm & send'}</Text>
            )}
          </Pressable>
        </ScrollView>
      )}

      {step === 'success' && selected && (
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={44} color={colors.onBrand} />
          </View>
          <Text style={styles.successTitle}>{isRequest ? 'Request recorded' : 'Payment sent'}</Text>
          <Text style={styles.successAmount} testID="send-success-amount">{formatUsd(cents)}</Text>
          <Text style={styles.successSub}>{isRequest ? 'From' : 'To'} {selected.name}</Text>
          <View style={{ width: '100%', paddingHorizontal: spacing.lg, marginTop: spacing.xl, gap: spacing.sm }}>
            <Pressable
              testID="send-view-history-button"
              onPress={() => router.replace('/(tabs)/activity')}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>View in history</Text>
            </Pressable>
            <Pressable
              testID="send-done-button"
              onPress={() => router.replace('/(tabs)/home')}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>Back to home</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

function prevStep(s: Step): Step {
  if (s === 'confirm') return 'amount';
  if (s === 'amount') return 'recipient';
  return 'recipient';
}

function StepDots({ step }: { step: Step }) {
  const idx = step === 'recipient' ? 0 : step === 'amount' ? 1 : 2;
  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.dot, i <= idx && styles.dotActive]} />
      ))}
    </View>
  );
}

function SummaryRow({ label, value, sub, strong }: { label: string; value: string; sub?: string; strong?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.summaryValue, strong && { fontSize: 18, fontWeight: '800' }]}>{value}</Text>
        {sub && <Text style={styles.summarySub}>{sub}</Text>}
      </View>
    </View>
  );
}

function Keypad({ onKey }: { onKey: (k: string) => void }) {
  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'del'],
  ];
  return (
    <View style={styles.keypad}>
      {rows.map((r, ri) => (
        <View key={ri} style={styles.keyRow}>
          {r.map((k) => (
            <Pressable
              key={k}
              testID={`keypad-key-${k}`}
              onPress={() => onKey(k)}
              style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.brandTertiary }]}
            >
              {k === 'del' ? (
                <Ionicons name="backspace-outline" size={22} color={colors.onSurface} />
              ) : (
                <Text style={styles.keyText}>{k}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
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
  dotsRow: { flexDirection: 'row', gap: 6, justifyContent: 'center', paddingBottom: spacing.md },
  dot: { width: 24, height: 3, borderRadius: 2, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.brand },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.onSurface, padding: 0 },
  sectionLabel: {
    marginLeft: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: spacing.xs,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brandTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.brandSecondary,
  },
  avatarText: { color: colors.onBrandTertiary, fontWeight: '700' },
  contactName: { fontSize: 15, fontWeight: '600', color: colors.onSurface },
  contactHandle: { fontSize: 12, color: colors.muted, marginTop: 2 },
  amountHeader: { alignItems: 'center', paddingVertical: spacing.md },
  avatarLarge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.brandSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarLargeText: { color: colors.onBrandSecondary, fontWeight: '800', fontSize: 20 },
  amountRecipient: { fontSize: 13, color: colors.muted, marginBottom: spacing.sm },
  amountValue: { fontSize: 52, fontWeight: '800', color: colors.onSurface, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  balanceHint: { fontSize: 12, color: colors.muted, marginTop: 4 },
  warn: { color: colors.error, fontSize: 12, marginTop: 4 },
  noteInput: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 14,
    color: colors.onSurface,
  },
  keypad: { marginTop: spacing.lg, paddingHorizontal: spacing.lg, gap: spacing.sm },
  keyRow: { flexDirection: 'row', gap: spacing.sm },
  key: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyText: { fontSize: 22, color: colors.onSurface, fontWeight: '600' },
  footerBtn: { padding: spacing.lg },
  primaryBtn: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.onBrand, fontWeight: '700', fontSize: 16 },
  secondaryBtn: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryBtnText: { color: colors.onSurface, fontWeight: '700', fontSize: 16 },
  confirmTitle: { fontSize: 22, fontWeight: '800', color: colors.onSurface, marginBottom: spacing.lg },
  summaryCard: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  summaryLabel: { fontSize: 13, color: colors.muted },
  summaryValue: { fontSize: 15, color: colors.onSurface, fontWeight: '600' },
  summarySub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.divider, marginHorizontal: spacing.md },
  demoNote: { fontSize: 12, color: colors.muted, marginTop: spacing.md, textAlign: 'center', paddingHorizontal: spacing.md },
  error: { color: colors.error, marginTop: spacing.md, textAlign: 'center' },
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
  successAmount: { fontSize: 36, fontWeight: '800', color: colors.onSurface, marginTop: 4, fontVariant: ['tabular-nums'] },
  successSub: { fontSize: 14, color: colors.muted, marginTop: 4 },
});
