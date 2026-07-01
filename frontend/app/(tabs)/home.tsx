import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { api, formatUsd, Transaction, User } from '@/src/api';
import { colors, radius, spacing, shadow } from '@/src/theme';
import { getUserId } from '@/src/session';
import TransactionRow from '@/src/components/TransactionRow';

const HERO_BG = 'https://images.pexels.com/photos/7135018/pexels-photo-7135018.jpeg';

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  const load = useCallback(async () => {
    const id = await getUserId();
    if (!id) {
      router.replace('/');
      return;
    }
    try {
      const [u, t] = await Promise.all([api.getUser(id), api.listTransactions(id)]);
      setUser(u);
      setTxns(t.slice(0, 6));
    } catch {
      router.replace('/');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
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
      <ScrollView
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar} testID="home-avatar">
            <Text style={styles.avatarText}>{user.avatar_initials}</Text>
          </View>
          <View style={styles.demoBadge} testID="home-demo-badge">
            <Ionicons name="leaf" size={11} color={colors.onBrand} />
            <Text style={styles.demoBadgeText}>PORTFOLIO DEMO</Text>
          </View>
        </View>

        {/* Balance hero card */}
        <View style={styles.heroWrap}>
          <ImageBackground source={{ uri: HERO_BG }} style={styles.heroBg} imageStyle={{ borderRadius: radius.lg }}>
            <LinearGradient
              colors={['rgba(61,77,65,0.55)', 'rgba(28,28,30,0.85)']}
              style={styles.heroScrim}
            />
            <BlurView intensity={30} tint="dark" style={styles.glassCard}>
              <Text style={styles.balanceLabel}>Available balance</Text>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceAmount} testID="home-balance-amount">
                  {showBalance ? formatUsd(user.balance_cents) : '••••••'}
                </Text>
                <Pressable
                  hitSlop={10}
                  onPress={() => setShowBalance((s) => !s)}
                  testID="home-toggle-balance"
                >
                  <Ionicons
                    name={showBalance ? 'eye-outline' : 'eye-off-outline'}
                    size={22}
                    color={colors.onBrand}
                  />
                </Pressable>
              </View>
              <Text style={styles.holderName}>{user.name}</Text>
            </BlurView>
          </ImageBackground>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <ActionButton
            testID="home-action-send"
            icon="arrow-up"
            label="Send"
            onPress={() => router.push('/send')}
          />
          <ActionButton
            testID="home-action-request"
            icon="arrow-down"
            label="Request"
            onPress={() => router.push({ pathname: '/send', params: { mode: 'request' } })}
          />
          <ActionButton
            testID="home-action-add-funds"
            icon="add"
            label="Add Funds"
            onPress={() => router.push('/add-funds')}
          />
        </View>

        {/* Recent activity */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent activity</Text>
          <Pressable testID="home-view-all" onPress={() => router.push('/(tabs)/activity')}>
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        </View>

        {txns.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={40} color={colors.muted} />
            <Text style={styles.emptyText}>No recent transactions</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {txns.map((t) => (
              <TransactionRow
                key={t.id}
                txn={t}
                onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: t.id } })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionButton({
  icon,
  label,
  onPress,
  testID,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable style={styles.actionBtn} onPress={onPress} testID={testID}>
      <View style={styles.actionCircle}>
        <Ionicons name={icon} size={22} color={colors.brand} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brandSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.onBrandSecondary, fontWeight: '700' },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  demoBadgeText: { color: colors.onBrand, fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  heroWrap: { paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  heroBg: { height: 200, borderRadius: radius.lg, overflow: 'hidden' },
  heroScrim: { ...StyleSheet.absoluteFillObject, borderRadius: radius.lg },
  glassCard: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600', letterSpacing: 0.4 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  balanceAmount: { color: colors.onBrand, fontSize: 34, fontWeight: '800', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  holderName: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 8 },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  actionBtn: { alignItems: 'center', flex: 1 },
  actionCircle: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.brandTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.brandSecondary,
    ...shadow.card,
  },
  actionLabel: { marginTop: 8, fontSize: 13, fontWeight: '600', color: colors.onSurface },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface },
  viewAll: { color: colors.brand, fontWeight: '600', fontSize: 14 },
  list: { paddingHorizontal: spacing.lg, gap: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  emptyText: { color: colors.muted, fontSize: 14 },
});
