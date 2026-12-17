import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useSubmitBookingReview } from '@/features/bookings/api';
import { RateReviewScreen } from '@/features/community/RateReviewScreen';
import { ApiError } from '@/lib/api';

export default function RateReview() {
  const router = useRouter();
  // Reviews attach to a completed booking on this backend.
  const { bookingId, venueName } = useLocalSearchParams<{ bookingId: string; venueName?: string }>();
  const submitReview = useSubmitBookingReview();

  return (
    <RateReviewScreen
      venueName={venueName}
      submitting={submitReview.isPending}
      onBack={() => router.back()}
      onSubmit={({ rating, tags, text }) => {
        if (!bookingId) return;
        submitReview.mutate(
          { bookingId, rating, tags, comment: text || undefined },
          {
            onSuccess: () => {
              Alert.alert('Thanks for the feedback! ⭐', 'Your review has been published.');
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
