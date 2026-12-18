import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, FilterChip, ScreenHeader, TextArea } from '@/components/ui';
import type { Booking, CancellationQuote } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

import { formatBookingRange } from './api';

const REASONS = [
  'Change of plans',
  'Weather',
  'Found another venue',
  'Not enough players',
  'Other',
];

export interface CancelBookingScreenProps {
  booking?: Booking;
  quote?: CancellationQuote;
  loading?: boolean;
  submitting?: boolean;
  onBack?: () => void;
  onConfirm?: (reason: string) => void;
}

export function CancelBookingScreen({
  booking,
  quote,
  loading,
  submitting,
  onBack,
  onConfirm,
}: CancelBookingScreenProps) {
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const finalReason = reason === 'Other' ? note.trim() || 'Other' : reason;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Cancel Booking" onBack={onBack} />

      {loading || !booking ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* What is being cancelled */}
          <View style={styles.card}>
            <AppText variant="label" color={Colors.heading}>
              {booking.venue.name}
            </AppText>
            <AppText variant="caption">{formatBookingRange(booking)}</AppText>
          </View>

          {/* Refund calculation */}
          {quote ? (
            <View style={styles.card}>
              <AppText variant="label" color={Colors.heading}>
                Refund summary
              </AppText>
              <View style={styles.row}>
                <AppText variant="caption">Cancellation fee</AppText>
                <AppText variant="label" color={Colors.danger}>
                  −${quote.cancellationFee.toFixed(2)}
                </AppText>
              </View>
              <View style={styles.row}>
                <AppText variant="caption">You get back</AppText>
                <AppText variant="label" color={Colors.green}>
                  ${quote.refundAmount.toFixed(2)}
                </AppText>
              </View>
              <View style={styles.policyBox}>
                <Ionicons name="information-circle-outline" size={16} color={Colors.textBody} />
                <AppText variant="caption" style={styles.policyText}>
                  {quote.policy}
                </AppText>
              </View>
            </View>
          ) : null}

          {/* Reason */}
          <View style={styles.section}>
            <AppText variant="label" color={Colors.heading}>
              Why are you cancelling?
            </AppText>
            <View style={styles.chips}>
              {REASONS.map((r) => (
                <FilterChip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
              ))}
            </View>
            {reason === 'Other' ? (
              <TextArea
                label="Tell us more"
                placeholder="Optional details…"
                value={note}
                onChangeText={setNote}
              />
            ) : null}
          </View>

          <Button
            label="Confirm cancellation"
            onPress={() => finalReason && onConfirm?.(finalReason)}
            loading={submitting}
            disabled={!reason}
          />
          <Button label="Keep booking" variant="outline" onPress={onBack} />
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
    padding: Spacing.md,
  },
  policyText: {
    flex: 1,
  },
  section: {
    gap: Spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
});
