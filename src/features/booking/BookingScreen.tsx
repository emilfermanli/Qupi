import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, FilterChip } from '@/components/ui';
import type { BookingQuote } from '@/lib/api';
import { Colors, Spacing } from '@/theme';

import { BookingHeader } from './components/BookingHeader';
import { ConfirmBar } from './components/ConfirmBar';
import { DateCard } from './components/DateCard';
import { DurationCard } from './components/DurationCard';
import { PlayersCard } from './components/PlayersCard';
import { PriceBreakdown } from './components/PriceBreakdown';
import { SlotChip } from './components/SlotChip';
import { VenueSummaryCard } from './components/VenueSummaryCard';

/** Subset of the server's `allowedDurations` (30…180) offered in the UI. */
const DURATIONS = [60, 90, 120];

/** Groups an array into fixed-size rows for grid layout. */
function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function SectionLabel({ children }: { children: string }) {
  return <AppText variant="label">{children}</AppText>;
}

export interface BookingDateOption {
  key: string; // ISO date (YYYY-MM-DD)
  weekday: string;
  day: string;
}

export interface BookingSlotOption {
  id: string;
  time: string; // "08:00"
  startTime: string; // ISO datetime
  /** Total for the currently selected duration (the server prices the whole slot). */
  price: number;
  available: boolean;
}

export interface BookingCourtOption {
  id: string;
  name: string;
  sport: string;
}

export interface BookingSelection {
  slotId: string;
  startTime: string;
  durationMinutes: number;
  players: number;
  total: number;
}

export interface BookingScreenProps {
  venueName?: string;
  venueImage?: string;
  venueLocation?: string;
  venueTag?: string;
  monthLabel?: string;
  dates?: BookingDateOption[];
  courts?: BookingCourtOption[];
  selectedCourtId?: string;
  onSelectCourt?: (id: string) => void;
  slots?: BookingSlotOption[];
  selectedDate?: string;
  /** Slot pre-selected on the venue screen (falls back to the first free slot). */
  initialSlotId?: string;
  /** Live server quote for the current selection; local estimate shown while loading. */
  quote?: BookingQuote | null;
  /** Server refusal for the current selection (too soon, slot taken…). */
  quoteError?: string;
  slotsLoading?: boolean;
  submitting?: boolean;
  onSelectDate?: (key: string) => void;
  /** Bubbles every selection change up so the route can fetch a quote. */
  onSelectionChange?: (selection: Omit<BookingSelection, 'total'> | null) => void;
  /** Fired on every duration pick, even when no slot is selectable (drives the slot refetch). */
  onDurationChange?: (minutes: number) => void;
  onBack?: () => void;
  onConfirm?: (selection: BookingSelection) => void;
}

export function BookingScreen({
  venueName = '',
  venueImage,
  venueLocation = '',
  venueTag,
  monthLabel = '',
  dates = [],
  courts = [],
  selectedCourtId,
  onSelectCourt,
  slots = [],
  selectedDate,
  initialSlotId,
  quote,
  quoteError,
  slotsLoading,
  submitting,
  onSelectDate,
  onSelectionChange,
  onDurationChange,
  onBack,
  onConfirm,
}: BookingScreenProps) {
  const [slotId, setSlotId] = useState<string | undefined>(initialSlotId);
  const [duration, setDuration] = useState(60);
  const [players, setPlayers] = useState(4);

  const availableSlots = slots.filter((s) => s.available);
  const slot = availableSlots.find((s) => s.id === slotId) ?? availableSlots[0];

  // Local estimate shown until the server quote arrives.
  const baseRate = slot?.price ?? 0;
  const total = quote?.total ?? baseRate;
  const blocked = !slot || !!quoteError || quote?.available === false;
  const money = (n: number) => `$${n.toFixed(2)}`;

  // Inform the route about the current selection (drives the live quote).
  useEffect(() => {
    onSelectionChange?.(
      slot
        ? { slotId: slot.id, startTime: slot.startTime, durationMinutes: duration, players }
        : null,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot?.id, duration, players]);

  return (
    <LinearGradient colors={[Colors.screenTop, Colors.screen]} style={styles.flex}>
      <BookingHeader onBack={onBack} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <VenueSummaryCard name={venueName} location={venueLocation} tag={venueTag} image={venueImage} />

        {/* Court picker */}
        {courts.length > 1 ? (
          <View style={styles.section}>
            <SectionLabel>SELECT COURT</SectionLabel>
            <View style={styles.courtRow}>
              {courts.map((court) => (
                <FilterChip
                  key={court.id}
                  label={court.name}
                  selected={court.id === selectedCourtId}
                  onPress={() => {
                    setSlotId(undefined);
                    onSelectCourt?.(court.id);
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* Date picker */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <SectionLabel>SELECT DATE</SectionLabel>
            <AppText variant="body" color={Colors.primary}>
              {monthLabel}
            </AppText>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
          >
            {dates.map((d) => (
              <DateCard
                key={d.key}
                weekday={d.weekday}
                day={d.day}
                selected={d.key === selectedDate}
                onPress={() => {
                  setSlotId(undefined);
                  onSelectDate?.(d.key);
                }}
              />
            ))}
          </ScrollView>
        </View>

        {/* Time slots */}
        <View style={styles.section}>
          <SectionLabel>AVAILABLE SLOTS</SectionLabel>
          {slotsLoading ? (
            <ActivityIndicator color={Colors.primary} />
          ) : availableSlots.length === 0 ? (
            <AppText variant="body">No available slots for this date.</AppText>
          ) : (
            <View style={styles.grid}>
              {chunk(availableSlots, 3).map((row, ri) => (
                <View key={ri} style={styles.gridRow}>
                  {row.map((s) => (
                    <SlotChip
                      key={s.id}
                      time={s.time}
                      selected={s.id === slot?.id}
                      onPress={() => setSlotId(s.id)}
                    />
                  ))}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <SectionLabel>DURATION</SectionLabel>
          <View style={styles.gridRow}>
            {DURATIONS.map((d) => (
              <DurationCard
                key={d}
                minutes={d}
                selected={d === duration}
                onPress={() => {
                  setDuration(d);
                  onDurationChange?.(d);
                }}
              />
            ))}
          </View>
        </View>

        {/* Players */}
        <View style={styles.section}>
          <SectionLabel>PLAYERS</SectionLabel>
          <PlayersCard value={players} onChange={setPlayers} />
        </View>

        {/* Price breakdown */}
        <View style={styles.section}>
          <SectionLabel>PRICE DETAILS</SectionLabel>
          <PriceBreakdown
            lines={
              quote
                ? [
                    { label: `Base Rate (${duration} min)`, amount: money(quote.price) },
                    { label: 'Service Fee', amount: money(quote.serviceFee) },
                    { label: 'Due now', amount: money(quote.deposit) },
                    ...(quote.remaining > 0
                      ? [{ label: 'Due at venue', amount: money(quote.remaining) }]
                      : []),
                  ]
                : [{ label: `Base Rate (${duration} min)`, amount: money(baseRate) }]
            }
            total={money(total)}
          />
          {quoteError || quote?.available === false ? (
            <AppText variant="caption" color={Colors.danger}>
              {quoteError ?? 'This slot was just taken. Please pick another time.'}
            </AppText>
          ) : null}
        </View>
      </ScrollView>

      <ConfirmBar
        amount={money(total)}
        onConfirm={() =>
          !submitting &&
          !blocked &&
          slot &&
          onConfirm?.({
            slotId: slot.id,
            startTime: slot.startTime,
            durationMinutes: duration,
            players,
            total,
          })
        }
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateRow: {
    gap: Spacing.md,
  },
  courtRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  grid: {
    gap: Spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});
