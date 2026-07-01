import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '@/src/api';
import { colors, spacing, radius } from '@/src/theme';
import { getUserId, saveUserId } from '@/src/session';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const id = await getUserId();
      if (id) {
        try {
          await api.getUser(id);
          router.replace('/(tabs)/home');
          return;
        } catch {
          // ignore, show login
        }
      }
      setChecking(false);
    })();
  }, [router]);

  const onLogin = async () => {
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    setLoading(true);
    try {
      const user = await api.login(email.trim(), name.trim() || undefined);
      await saveUserId(user.id);
      router.replace('/(tabs)/home');
    } catch (e: any) {
      setError(e?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.surface }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.badgeRow}>
            <View style={styles.demoBadge} testID="portfolio-demo-badge">
              <Ionicons name="leaf" size={12} color={colors.onBrand} />
              <Text style={styles.demoBadgeText}>PORTFOLIO DEMO</Text>
            </View>
          </View>

          <View style={styles.hero}>
            <LinearGradient
              colors={[colors.brand, colors.brandDark]}
              style={styles.logoCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="leaf-outline" size={36} color={colors.onBrand} />
            </LinearGradient>
            <Text style={styles.appName}>Aura</Text>
            <Text style={styles.tagline}>A tactile digital wallet — for demo purposes only. No real money is moved.</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              testID="login-email-input"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
            <Text style={[styles.label, { marginTop: spacing.md }]}>Name (optional)</Text>
            <TextInput
              testID="login-name-input"
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            {error && <Text style={styles.error}>{error}</Text>}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            testID="login-submit-button"
            onPress={onLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.cta,
              (pressed || loading) && { opacity: 0.85 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={colors.onBrand} />
            ) : (
              <>
                <Ionicons name="finger-print" size={20} color={colors.onBrand} />
                <Text style={styles.ctaText}>Continue</Text>
              </>
            )}
          </Pressable>
          <Text style={styles.disclaimer}>Demo balance & transactions only — not connected to any bank.</Text>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingRoot: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, flexGrow: 1 },
  badgeRow: { alignItems: 'flex-start', paddingTop: spacing.md },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  demoBadgeText: { color: colors.onBrand, fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  hero: { alignItems: 'center', marginTop: spacing.xxl, marginBottom: spacing.xxl },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  appName: { fontSize: 40, fontWeight: '800', color: colors.onSurface, letterSpacing: -1 },
  tagline: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    lineHeight: 20,
  },
  form: { marginTop: spacing.lg },
  label: { fontSize: 12, fontWeight: '600', color: colors.muted, marginBottom: spacing.xs, letterSpacing: 0.4 },
  input: {
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.onSurface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  error: { color: colors.error, marginTop: spacing.md, fontSize: 13 },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
    paddingTop: spacing.md,
    borderTopColor: colors.divider,
  },
  cta: {
    backgroundColor: colors.brand,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  ctaText: { color: colors.onBrand, fontSize: 16, fontWeight: '700' },
  disclaimer: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: spacing.md },
});
