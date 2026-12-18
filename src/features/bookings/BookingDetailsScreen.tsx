import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, Divider, ScreenHeader } from '@/components/ui';
import type { Booking } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

import { canBookingDo, formatBookingDate, formatBookingTime } from './api';

export interface BookingDetailsScreenProps {
  booking?: Booking;
  loading?: boolean;
  onBack?: () => void;
  onCancel?: () => void;
  onReschedule?: () => void;
  onFindPlayers?: () => void;
  onReview?: () => void;
  onBookAgain?: () => void;
  onSupport?: () => void;
}

const money = (n?: number | null) => Number(n ?? 0).toFixed(2);

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="label" color={Colors.heading}>
        {value}
      </AppText>
    </View>
  );
}

export function BookingDetailsScreen({
  booking,
  loading,
  onBack,
  onCancel,
  onReschedule,
  onFindPlayers,
  onReview,
  onBookAgain,
  onSupport,
}: BookingDetailsScreenProps) {
  const insets = useSafeAreaInsets();

  const handleShare = () => {
    if (!booking) return;
    Share.share({
      message: `My game at ${booking.venue.name} — ${formatBookingDate(booking.startTime)} ${formatBookingTime(booking.startTime)}. Booking ${booking.code ?? booking.id}.`,
    });
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Booking Details"
        onBack={onBack}
        right={
          <Pressable onPress={handleShare} hitSlop={8} accessibilityLabel="Share" style={styles.shareButton}>
            <Ionicons name="share-outline" size={22} color={Colors.primary} />
          </Pressable>
        }
      />

      {loading || !booking ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary card */}
          <View style={styles.card}>
            <AppText variant="h2">{booking.venue.name}</AppText>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={15} color={Colors.textBody} />
              <AppText variant="body">{booking.venue.address}</AppText>
            </View>

            <Divider />

            <Row label="Booking ID" value={booking.code ?? booking.id} />
            <Row label="Date" value={formatBookingDate(booking.startTime)} />
            <Row
              label="Time"
              value={`${formatBookingTime(booking.startTime)} – ${formatBookingTime(booking.endTime)}`}
            />
            <Row label="Duration" value={`${booking.durationMinutes} min`} />
            {booking.courtName ? <Row label="Court" value={booking.courtName} /> : null}
            {booking.players > 0 ? <Row label="Players" value={String(booking.players)} /> : null}
            <Row label="Status" value={booking.status.split('_').join(' ').toUpperCase()} />
          </View>

          {/* Payment card */}
          <View style={styles.card}>
            <AppText variant="label" color={Colors.heading}>
              Payment
            </AppText>
            <Row label="Total price" value={`$${money(booking.price)}`} />
            <Row label="Paid" value={`$${money(booking.deposit)}`} />
            {booking.remaining > 0 ? (
              <Row label="Due at venue" value={`$${money(booking.remaining)}`} />
            ) : null}
            {booking.status === 'cancelled' ? (
              <>
                {booking.cancellationReason ? (
                  <Row label="Cancel reason" value={booking.cancellationReason} />
                ) : null}
                <Row
                  label="Refund"
                  value={
                    booking.refundStatus === 'processed'
                      ? `$${money(booking.refundAmount)} refunded`
                      : booking.refundStatus === 'pending'
                        ? `$${money(booking.refundAmount)} pending`
                        : 'No refund'
                  }
                />
              </>
            ) : null}
          </View>

          {/* Policy */}
          {booking.status === 'reschedule_requested' ? (
            <View style={styles.policyBox}>
              <Ionicons name="time-outline" size={18} color={Colors.textBody} />
              <AppText variant="caption" style={styles.policyText}>
                Your reschedule request is waiting for the venue. The booking keeps its current
                time until they confirm.
              </AppText>
            </View>
          ) : null}
          {booking.cancellationPolicy && canBookingDo(booking, 'CANCEL') ? (
            <View style={styles.policyBox}>
              <Ionicons name="information-circle-outline" size={18} color={Colors.textBody} />
              <AppText variant="caption" style={styles.policyText}>
                {booking.cancellationPolicy}
              </AppText>
            </View>
          ) : null}

          {/* Status-dependent actions */}
          <View style={styles.actions}>
            {booking.status === 'confirmed' ||
            booking.status === 'pending' ||
            booking.status === 'reschedule_requested' ? (
              <>
                {/* Buttons follow the server's `allowedActions` for this booking. */}
                {booking.status === 'confirmed' ? (
                  <Button label="Find missing players" onPress={onFindPlayers} />
                ) : null}
                {canBookingDo(booking, 'RESCHEDULE') ? (
                  <Button label="Reschedule" variant="outline" onPress={onReschedule} />
                ) : null}
                {canBookingDo(booking, 'CANCEL') ? (
                  <Button label="Cancel booking" variant="outline" onPress={onCancel} />
                ) : null}
                <Button label="Contact support" variant="outline" onPress={onSupport} />
              </>
            ) : booking.status === 'completed' ? (
              <>
                {booking.hasReview ? null : <Button label="Rate & review venue" onPress={onReview} />}
                <Button label="Book again" variant="outline" onPress={onBookAgain} />
              </>
            ) : (
              <>
                <Button label="Book again" onPress={onBookAgain} />
                <Button label="Contact support" variant="outline" onPress={onSupport} />
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screen,
  },
  shareButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.base,
  },
  stateWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  policyBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceVioletSoft,
    borderRadius: Radius.md,
    padding: Spacing.base,
  },
  policyText: {
    flex: 1,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
});
