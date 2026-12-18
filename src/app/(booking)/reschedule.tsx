import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { useBooking, useRescheduleBooking } from '@/features/bookings/api';
import { RescheduleScreen } from '@/features/bookings/RescheduleScreen';
import { localDateKey, useVenueAvailability } from '@/features/venues/api';
import { ApiError } from '@/lib/api';

const isoDate = (d: Date) => localDateKey(d);

function buildDates() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + 1 + i); // reschedule starts from tomorrow
    return {
      key: isoDate(d),
      weekday: d.toLocaleDateString([], { weekday: 'short' }).toUpperCase(),
      day: String(d.getDate()),
    };
  });
}

export default function Reschedule() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dates = buildDates();
  const [date, setDate] = useState(dates[0].key);

  const { data: booking, isLoading } = useBooking(id);
  // Same court as the original booking — reschedule keeps the court server-side.
  const { data: slots } = useVenueAvailability(
    booking?.venue.id || undefined,
    date,
    booking?.courtId,
    booking?.durationMinutes,
  );
  const reschedule = useRescheduleBooking();

  return (
    <RescheduleScreen
      booking={booking}
      dates={dates}
      selectedDate={date}
      slots={slots}
      loading={isLoading}
      submitting={reschedule.isPending}
      onSelectDate={setDate}
      onBack={() => router.back()}
      onSubmit={(slot) => {
        if (!id || !booking) return;
        reschedule.mutate(
          {
            bookingId: id,
            requestedStartsAt: slot.startTime,
            durationMinutes: booking.durationMinutes,
          },
          {
            onSuccess: () => {
              Alert.alert(
                'Request sent',
                'The venue will review your reschedule request. You will be notified once confirmed.',
              );
              router.back();
            },
            onError: (e) =>
              Alert.alert(
                'Could not submit',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        );
      }}
    />
  );
}
