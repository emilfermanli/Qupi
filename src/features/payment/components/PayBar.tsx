import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface PayBarProps {
  amount: string;
  disclaimer?: string;
  loading?: boolean;
  onPay?: () => void;
}

/** Pinned bottom pay button with a legal disclaimer. */
export const PayBar = memo(function PayBar({
  amount,
  disclaimer = 'By confirming, you agree to our Terms & Fan Policies.',
  loading,
  onPay,
}: PayBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.xl) }]}>
      <Pressable
        onPress={loading ? undefined : onPay}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <>
            <AppText variant="body" color={Colors.white}>
              Pay {amount} Deposit
            </AppText>
            <Ionicons name="lock-closed" size={16} color={Colors.white} />
          </>
        )}
      </Pressable>

      <AppText variant="overline" color={Colors.iconMuted} style={styles.disclaimer}>
        {disclaimer}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  disclaimer: {
    textAlign: 'center',
  },
});
