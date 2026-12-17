import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/theme';

export interface Booking {
  id: string;
  venue: string;
  detail: string;
  status: string;
}

export interface BookingSelectCardProps {
  booking: Booking;
  selected: boolean;
  onPress?: () => void;
}

/** Selectable booking card for the "which booking?" step. */
export const BookingSelectCard = memo(function BookingSelectCard({
  booking,
  selected,
  onPress,
}: BookingSelectCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.card, selected ? styles.selected : styles.idle]}
    >
      <View style={styles.topRow}>
        <View style={[styles.badge, selected ? styles.badgeOn : styles.badgeOff]}>
          <AppText variant="badge" color={selected ? Colors.white : Colors.green}>
            {booking.status}
          </AppText>
        </View>
        <Ionicons
          name="checkmark-circle"
          size={20}
          color={selected ? Colors.white : Colors.divider}
        />
      </View>
      <AppText variant="body" color={selected ? Colors.white : Colors.heading}>
        {booking.venue}
      </AppText>
      <AppText variant="caption" color={selected ? 'rgba(255,255,255,0.85)' : Colors.textBody}>
        {booking.detail}
      </AppText>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 200,
    borderRadius: Radius.card,
    padding: Spacing.xl,
    gap: Spacing.sm,
    borderWidth: 1,
  },
  idle: {
    backgroundColor: Colors.card,
    borderColor: Colors.divider,
  },
  selected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
  },
  badgeOn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  badgeOff: {
    backgroundColor: 'rgba(0,110,10,0.1)',
  },
});
