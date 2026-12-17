import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ConfirmBarProps {
  dueLabel?: string;
  amount: string;
  ctaLabel?: string;
  onConfirm?: () => void;
}

/** Pinned bottom bar: amount due and the confirm-and-pay CTA. */
export const ConfirmBar = memo(function ConfirmBar({
  dueLabel = 'Due now',
  amount,
  ctaLabel = 'Confirm & Pay',
  onConfirm,
}: ConfirmBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.lg) }]}>
      <View style={styles.due}>
        <AppText variant="overline">{dueLabel}</AppText>
        <AppText variant="h2">{amount}</AppText>
      </View>

      <Pressable
        onPress={onConfirm}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
      >
        <AppText variant="button" color={Colors.white}>
          {ctaLabel}
        </AppText>
        <Ionicons name="chevron-forward" size={14} color={Colors.white} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.base,
    backgroundColor: Colors.screen,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
  },
  due: {
    gap: 2,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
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
});
