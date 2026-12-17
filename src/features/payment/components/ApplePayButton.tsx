import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface ApplePayButtonProps {
  onPress?: () => void;
}

/** Black Apple Pay express-checkout button. */
export const ApplePayButton = memo(function ApplePayButton({
  onPress,
}: ApplePayButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Pay with Apple Pay"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons name="logo-apple" size={18} color={Colors.white} />
      <AppText variant="bodyStrong" color={Colors.white}>
        Pay with Apple Pay
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Colors.black,
  },
  pressed: {
    opacity: 0.85,
  },
});
