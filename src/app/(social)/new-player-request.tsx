import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { formatBookingRange, useBookings } from '@/features/bookings/api';
import { useCreatePlayerRequest } from '@/features/community/api';
import { NewPlayerRequestScreen } from '@/features/create/NewPlayerRequestScreen';
import { ApiError } from '@/lib/api';

export default function NewPlayerRequest() {
  const router = useRouter();
  const { data: bookings } = useBookings('confirmed', { limit: 100 });
  // Snapshot once per visit — render must stay pure.
  const [now] = useState(() => Date.now());
  const createRequest = useCreatePlayerRequest();

  return (
    <NewPlayerRequestScreen
      bookings={(bookings ?? [])
        // A game that already started can't recruit players.
        .filter((b) => new Date(b.startTime).getTime() > now)
        .map((b) => ({
          id: b.id,
          venue: b.venue.name,
          detail: formatBookingRange(b),
          status: 'Confirmed',
        }))}
      publishing={createRequest.isPending}
      onBack={() => router.back()}
      onPublish={(values) =>
        createRequest.mutate(
          {
            bookingId: values.bookingId,
            playersNeeded: values.playersNeeded,
            skillLevel: values.skillLevel.toLowerCase(),
            position: values.position,
            contactMethod: values.contactMethod,
            description: values.description || undefined,
          },
          {
            onSuccess: () => router.replace('/community'),
            onError: (e) =>
              Alert.alert(
                'Could not publish',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        )
      }
    />
  );
}
