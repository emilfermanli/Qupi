import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
  useBookingQuote,
  useCreateBooking,
  usePaymentMethods,
} from '@/features/bookings/api';
import { BookingScreen, type BookingSelection } from '@/features/booking/BookingScreen';
import { localDateKey, sportLabel, useVenue, useVenueAvailability } from '@/features/venues/api';
import { ApiError } from '@/lib/api';

const isoDate = (d: Date) => localDateKey(d);

/** Next 7 days for the date strip. */
function buildDates() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      key: isoDate(d),
      weekday: d.toLocaleDateString([], { weekday: 'short' }).toUpperCase(),
      day: String(d.getDate()),
    };
  });
}

export default function Booking() {
  const router = useRouter();
  const params = useLocalSearchParams<{ venueId?: string; date?: string; slotId?: string }>();
  const venueId = params.venueId ?? '';

  const dates = useMemo(() => buildDates(), []);
  const [date, setDate] = useState(params.date ?? dates[0].key);
  // Slot ids are `courtId|startsAt` — a slot picked on the venue screen also fixes the court.
  const [courtId, setCourtId] = useState<string | undefined>(
    params.slotId?.includes('|') ? params.slotId.split('|')[0] : undefined,
  );
  const [selection, setSelection] = useState<Omit<BookingSelection, 'total'> | null>(null);

  const { data: venue } = useVenue(venueId);
  const courts = venue?.courts ?? [];
  const activeCourtId = courtId ?? courts[0]?.id;

  // Slots (and their prices) depend on the chosen duration — the server only
  // returns start times that fit `durationMinutes` before closing/next booking.
  const [durationMinutes, setDurationMinutes] = useState(60);
  const { data: slots, isLoading: slotsLoading } = useVenueAvailability(
    venueId,
    date,
    activeCourtId,
    durationMinutes,
  );
  const { data: paymentMethods } = usePaymentMethods();
  const createBooking = useCreateBooking();

  // Live quote for the current selection.
  const { data: quote, error: quoteError } = useBookingQuote(
    selection && activeCourtId
      ? {
          venueId,
          courtId: activeCourtId,
          startsAt: selection.startTime,
          durationMinutes: selection.durationMinutes,
          players: selection.players,
        }
      : null,
  );

  // `new Date('YYYY-MM-DD')` parses as UTC — anchor at local noon for the label.
  const monthLabel = new Date(`${date}T12:00:00`).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });
  const activeCourt = courts.find((c) => c.id === activeCourtId);

  return (
    <BookingScreen
      venueName={venue?.name ?? ''}
      venueImage={venue?.photos?.[0]}
      venueLocation={venue?.address ?? ''}
      venueTag={
        activeCourt ? sportLabel(activeCourt.sport) : venue ? sportLabel(venue.sports[0]) : undefined
      }
      initialSlotId={params.slotId || undefined}
      slotsLoading={slotsLoading}
      quoteError={quoteError instanceof ApiError ? quoteError.message : undefined}
      monthLabel={monthLabel}
      dates={dates}
      courts={courts.map((c) => ({ id: c.id, name: c.name, sport: c.sport }))}
      selectedCourtId={activeCourtId}
      onSelectCourt={setCourtId}
      selectedDate={date}
      onSelectDate={setDate}
      slots={(slots ?? []).map((s) => ({
        id: s.id,
        time: new Date(s.startTime).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        startTime: s.startTime,
        price: s.price,
        available: s.status === 'available',
      }))}
      quote={quote ?? null}
      submitting={createBooking.isPending}
      onSelectionChange={setSelection}
      onDurationChange={setDurationMinutes}
      onBack={() => router.back()}
      onConfirm={(sel) => {
        if (!activeCourtId) {
          Alert.alert('Booking', 'Please select a court.');
          return;
        }
        // Payment intents are not live on the backend yet — the booking is
        // confirmed directly; a saved card (if any) is attached.
        const defaultMethod = paymentMethods?.find((m) => m.isDefault) ?? paymentMethods?.[0];
        createBooking.mutate(
          {
            venueId,
            courtId: activeCourtId,
            startsAt: sel.startTime,
            durationMinutes: sel.durationMinutes,
            players: sel.players,
            paymentMethodId: defaultMethod?.id,
          },
          {
            onSuccess: (booking) =>
              router.replace({ pathname: '/confirmation', params: { bookingId: booking.id } }),
            onError: (e) =>
              Alert.alert(
                'Booking failed',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        );
      }}
    />
  );
}
