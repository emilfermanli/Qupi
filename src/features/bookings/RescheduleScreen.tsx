import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, ScreenHeader } from '@/components/ui';
import type { AvailabilitySlot, Booking } from '@/lib/api';
import { Colors, Radius, Spacing } from '@/theme';

import { formatBookingRange } from './api';

export interface RescheduleDateOption {
  key: string;
  weekday: string;
  day: string;
}

export interface RescheduleScreenProps {
  booking?: Booking;
  dates?: RescheduleDateOption[];
  selectedDate?: string;
  slots?: AvailabilitySlot[];
  loading?: boolean;
  submitting?: boolean;
  onSelectDate?: (key: string) => void;
  onBack?: () => void;
  onSubmit?: (slot: AvailabilitySlot) => void;
}

function slotTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function RescheduleScreen({
  booking,
  dates = [],
  selectedDate,
  slots = [],
  loading,
  submitting,
  onSelectDate,
  onBack,
  onSubmit,
}: RescheduleScreenProps) {
  const insets = useSafeAreaInsets();
  const [slotId, setSlotId] = useState<string | undefined>(undefined);

  const availableSlots = slots.filter((s) => s.status === 'available');
  const selected = availableSlots.find((s) => s.id === slotId);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Reschedule" onBack={onBack} />

      {loading || !booking ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.xxxl }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Current booking */}
          <View style={styles.card}>
            <AppText variant="overline">CURRENT BOOKING</AppText>
            <AppText variant="label" color={Colors.heading}>
              {booking.venue.name}
            </AppText>
            <AppText variant="caption">{formatBookingRange(booking)}</AppText>
          </View>

          {/* Warning */}
          <View style={styles.warnBox}>
            <Ionicons name="warning-outline" size={18} color="#8A6D00" />
            <AppText variant="caption" style={styles.warnText}>
              Reschedule requests are reviewed by the venue. The price or deposit may change for
              the new slot.
            </AppText>
          </View>

          {/* New date */}
          <AppText variant="label" color={Colors.heading}>
            Pick a new date
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
          >
            {dates.map((d) => {
              const active = d.key === selectedDate;
              return (
                <Pressable
                  key={d.key}
                  onPress={() => {
                    setSlotId(undefined);
                    onSelectDate?.(d.key);
                  }}
                  style={[styles.dateCard, active && styles.dateCardActive]}
                >
                  <AppText variant="overline" color={active ? Colors.white : Colors.textBody}>
                    {d.weekday}
                  </AppText>
                  <AppText variant="label" color={active ? Colors.white : Colors.heading}>
                    {d.day}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* New slot */}
          <AppText variant="label" color={Colors.heading}>
            Pick a new time
          </AppText>
          {availableSlots.length === 0 ? (
            <AppText variant="body">No available slots for this date.</AppText>
          ) : (
            <View style={styles.slotGrid}>
              {availableSlots.map((s) => {
                const active = s.id === slotId;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setSlotId(s.id)}
                    style={[styles.slotChip, active && styles.slotChipActive]}
                  >
                    <AppText variant="label" color={active ? Colors.white : Colors.heading}>
                      {slotTime(s.startTime)}
                    </AppText>
                    <AppText variant="overline" color={active ? Colors.white : Colors.textBody}>
                      ${s.price}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Button
            label="Submit reschedule request"
            loading={submitting}
            disabled={!selected}
            onPress={() => selected && onSubmit?.(selected)}
          />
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
    gap: Spacing.xs,
  },
  warnBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,179,0,0.12)',
    borderRadius: Radius.md,
    padding: Spacing.base,
  },
  warnText: {
    flex: 1,
  },
  dateRow: {
    gap: Spacing.md,
  },
  dateCard: {
    width: 56,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  slotChip: {
    minWidth: 96,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    alignItems: 'center',
    gap: 2,
  },
  slotChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
});
