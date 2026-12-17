import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useBooking, useCancelBooking } from '@/features/bookings/api';
import { CancelBookingScreen } from '@/features/bookings/CancelBookingScreen';
import { ApiError } from '@/lib/api';

export default function CancelBooking() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: booking, isLoading } = useBooking(id);
  // No cancellation-quote endpoint on the backend — the policy text on the
  // booking is shown instead; refund is decided server-side on cancel.
  const cancelBooking = useCancelBooking();

  const handleConfirm = (reason: string) => {
    if (!id) return;
    cancelBooking.mutate(
      { bookingId: id, reason },
      {
        onSuccess: () => {
          // Back to the details screen, which now shows the cancelled state.
          router.back();
        },
        onError: (e) => {
          Alert.alert(
            'Cancellation failed',
            e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
          );
        },
      },
    );
  };

  return (
    <CancelBookingScreen
      booking={booking}
      loading={isLoading}
      submitting={cancelBooking.isPending}
      onBack={() => router.back()}
      onConfirm={handleConfirm}
    />
  );
}
