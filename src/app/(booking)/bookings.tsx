import { useRouter } from 'expo-router';

import { MyBookingsScreen } from '@/features/bookings/MyBookingsScreen';

export default function Bookings() {
  const router = useRouter();

  return (
    <MyBookingsScreen
      onBack={() => router.back()}
      onOpenBooking={(booking) =>
        router.push({ pathname: '/booking-details', params: { id: booking.id } })
      }
      onExplore={() => router.replace('/explore')}
    />
  );
}
