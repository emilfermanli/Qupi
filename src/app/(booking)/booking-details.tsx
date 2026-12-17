import { useLocalSearchParams, useRouter } from 'expo-router';

import { useBooking } from '@/features/bookings/api';
import { BookingDetailsScreen } from '@/features/bookings/BookingDetailsScreen';

export default function BookingDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: booking, isLoading } = useBooking(id);

  return (
    <BookingDetailsScreen
      booking={booking}
      loading={isLoading}
      onBack={() => router.back()}
      onCancel={() => router.push({ pathname: '/cancel-booking', params: { id: id ?? '' } })}
      onReschedule={() => router.push({ pathname: '/reschedule', params: { id: id ?? '' } })}
      onFindPlayers={() => router.push('/new-player-request')}
      onReview={() =>
        booking &&
        router.push({
          pathname: '/rate-review',
          params: { bookingId: booking.id, venueName: booking.venue.name },
        })
      }
      onBookAgain={() =>
        booking && router.push({ pathname: '/venue', params: { id: booking.venue.id } })
      }
      onSupport={() => router.push('/help')}
    />
  );
}
