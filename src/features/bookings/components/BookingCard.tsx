import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Badge } from '@/components/ui';
import type { Booking } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

import { formatBookingRange } from '../api';

const STATUS_META: Record<string, { label: string; background: string; color: string }> = {
  pending: { label: 'PENDING', background: 'rgba(255,179,0,0.15)', color: '#8A6D00' },
  confirmed: { label: 'CONFIRMED', background: 'rgba(25,190,34,0.15)', color: Colors.green },
  completed: { label: 'COMPLETED', background: Colors.surfaceVioletSoft, color: Colors.primary },
  cancelled: { label: 'CANCELLED', background: 'rgba(186,26,26,0.12)', color: Colors.danger },
  no_show: { label: 'NO SHOW', background: 'rgba(186,26,26,0.12)', color: Colors.danger },
  reschedule_requested: {
    label: 'RESCHEDULE PENDING',
    background: 'rgba(255,179,0,0.15)',
    color: '#8A6D00',
  },
};

export interface BookingCardProps {
  booking: Booking;
  onPress?: () => void;
}

/** Booking row on the My Bookings list. */
export const BookingCard = memo(function BookingCard({ booking, onPress }: BookingCardProps) {
  const status = STATUS_META[booking.status] ?? STATUS_META.pending;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.topRow}>
        <AppText variant="label" color={Colors.heading} style={styles.venueName}>
          {booking.venue.name}
        </AppText>
        <Badge label={status.label} background={status.background} color={status.color} />
      </View>

      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={14} color={Colors.textBody} />
        <AppText variant="caption">{formatBookingRange(booking)}</AppText>
      </View>
      <View style={styles.metaRow}>
        <Ionicons name="location-outline" size={14} color={Colors.textBody} />
        <AppText variant="caption">{booking.venue.address}</AppText>
      </View>

      <View style={styles.bottomRow}>
        <AppText variant="caption">
          {/* The list payload carries no player count — only show it when known. */}
          {[
            booking.sport ? booking.sport.charAt(0).toUpperCase() + booking.sport.slice(1) : null,
            `${booking.durationMinutes} min`,
            booking.players > 0 ? `${booking.players} players` : null,
          ]
            .filter(Boolean)
            .join(' • ')}
        </AppText>
        {booking.remaining > 0 && booking.status === 'confirmed' ? (
          <AppText variant="label" color={Colors.primary}>
            ${booking.remaining} due at venue
          </AppText>
        ) : (
          <AppText variant="label" color={Colors.heading}>
            ${booking.price}
          </AppText>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  venueName: {
    flexShrink: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
});
