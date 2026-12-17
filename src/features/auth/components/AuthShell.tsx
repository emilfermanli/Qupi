import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface AuthShellProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  /** Inline error shown above the card content. */
  error?: string | null;
  children: ReactNode;
  /** Row rendered under the card (e.g. "Already have an account?"). */
  footer?: ReactNode;
}

/** Shared chrome for auth screens: gradient, back header, hero, bento card. */
export function AuthShell({ title, subtitle, onBack, error, children, footer }: AuthShellProps) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color={Colors.primary} />
          </Pressable>
        ) : null}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <AppText variant="h1" style={styles.center}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="body" style={styles.center}>
                {subtitle}
              </AppText>
            ) : null}
          </View>

          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={Colors.danger} />
                <AppText variant="label" color={Colors.danger} style={styles.errorText}>
                  {error}
                </AppText>
              </View>
            ) : null}
            {children}
          </View>

          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
  header: {
    height: 56,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.sm,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xxxl,
    gap: Spacing.xxxl,
  },
  hero: {
    gap: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    padding: Spacing.xl,
    shadowColor: '#231043',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(220, 38, 38, 0.08)',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  errorText: {
    flex: 1,
  },
});
