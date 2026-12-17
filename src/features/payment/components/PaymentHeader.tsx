import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ScreenHeader } from '@/components/ui';
import { Colors } from '@/theme';

export interface PaymentHeaderProps {
  onBack?: () => void;
  onInfo?: () => void;
}

/** Payment app bar — standard ScreenHeader with a security info action. */
export const PaymentHeader = memo(function PaymentHeader({ onBack, onInfo }: PaymentHeaderProps) {
  return (
    <ScreenHeader
      wordmark
      onBack={onBack}
      right={
        <Pressable
          onPress={onInfo}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Payment security"
          style={styles.icon}
        >
          <Ionicons name="lock-closed-outline" size={22} color={Colors.primary} />
        </Pressable>
      }
    />
  );
});

const styles = StyleSheet.create({
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
