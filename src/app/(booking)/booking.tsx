import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import {
  useBookingQuote,
  useCreateBooking,
  usePaymentMethods,
} from '@/features/bookings/api';
import { BookingScreen, type BookingSelection } from '@/features/booking/BookingScreen';
import { sportLabel, useVenue, useVenueAvailability } from '@/features/venues/api';
import { ApiError } from '@/lib/api';

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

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
  const params = useLocalSearchParams<{ venueId?: string; date?: string }>();
  const venueId = params.venueId ?? '';

  const dates = useMemo(() => buildDates(), []);
  const [date, setDate] = useState(params.date ?? dates[0].key);
  const [courtId, setCourtId] = useState<string | undefined>(undefined);
  const [selection, setSelection] = useState<Omit<BookingSelection, 'total'> | null>(null);

  const { data: venue } = useVenue(venueId);
  const courts = venue?.courts ?? [];
  const activeCourtId = courtId ?? courts[0]?.id;

  const { data: slots } = useVenueAvailability(venueId, date, activeCourtId);
  const { data: paymentMethods } = usePaymentMethods();
  const createBooking = useCreateBooking();

  // Live quote for the current selection.
  const { data: quote } = useBookingQuote(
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

  const monthLabel = new Date(date).toLocaleDateString([], { month: 'long', year: 'numeric' });

  return (
    <BookingScreen
      venueName={venue?.name ?? ''}
      venueLocation={venue?.address ?? ''}
      venueTag={venue ? sportLabel(venue.sports[0]) : undefined}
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
      onBack={() => router.back()}
      onConfirm={(sel) => {
        if (!activeCourtId) {
          Alert.alert('Booking', 'Please select a court.');
          return;
        }
        // Payment intents are not live on the backend yet — book directly;
        // the default saved card (if any) is attached for the deposit.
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
