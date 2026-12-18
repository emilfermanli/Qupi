import { useLocalSearchParams, useRouter } from 'expo-router';
import { Share } from 'react-native';

import {
  formatBookingDate,
  formatBookingTime,
  useBooking,
} from '@/features/bookings/api';
import { ConfirmationScreen } from '@/features/confirmation/ConfirmationScreen';
import { sportLabel } from '@/features/venues/api';

export default function Confirmation() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const { data: booking } = useBooking(bookingId);

  return (
    <ConfirmationScreen
      tag={booking ? sportLabel(booking.sport) : 'Booking'}
      title={booking?.venue.name ?? ''}
      info={
        booking
          ? [
              {
                label: 'DATE & TIME',
                value: `${formatBookingDate(booking.startTime)}, ${formatBookingTime(booking.startTime)}`,
              },
              { label: 'LOCATION', value: booking.venue.address },
              {
                label: 'DETAILS',
                value: `${booking.durationMinutes} min • ${booking.players} players`,
              },
              { label: 'CONF. CODE', value: booking.code ?? booking.id, highlight: true },
            ]
          : []
      }
      total={booking ? `$${booking.price.toFixed(2)}` : ''}
      onHome={() => router.replace('/home')}
      onShare={() =>
        booking &&
        Share.share({
          message: `I booked ${booking.venue.name} on ${formatBookingDate(booking.startTime)} at ${formatBookingTime(booking.startTime)} — join me! Code: ${booking.code ?? booking.id}`,
        })
      }
      onViewBooking={() =>
        bookingId && router.replace({ pathname: '/booking-details', params: { id: bookingId } })
      }
    />
  );
}
