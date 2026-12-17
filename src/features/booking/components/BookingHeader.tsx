import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ScreenHeader } from '@/components/ui';
import { Colors } from '@/theme';

export interface BookingHeaderProps {
  title?: string;
  onBack?: () => void;
  onHelp?: () => void;
}

/** Booking flow app bar — standard ScreenHeader with a help action. */
export const BookingHeader = memo(function BookingHeader({
  title = 'Booking',
  onBack,
  onHelp,
}: BookingHeaderProps) {
  return (
    <ScreenHeader
      title={title}
      onBack={onBack}
      right={
        <Pressable
          onPress={onHelp}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Help"
          style={styles.icon}
        >
          <Ionicons name="help-circle-outline" size={22} color={Colors.primary} />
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
