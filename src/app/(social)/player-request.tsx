import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useJoinPlayerRequest, usePlayerRequest } from '@/features/community/api';
import { PlayerRequestDetailsScreen } from '@/features/community/PlayerRequestDetailsScreen';
import { sportLabel } from '@/features/venues/api';
import { ApiError } from '@/lib/api';

export default function PlayerRequestDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: request, isLoading } = usePlayerRequest(id);
  const joinRequest = useJoinPlayerRequest();

  return (
    <PlayerRequestDetailsScreen
      request={request}
      loading={isLoading}
      joining={joinRequest.isPending}
      sportLabel={sportLabel}
      onBack={() => router.back()}
      onJoin={() => {
        if (!id) return;
        joinRequest.mutate(id, {
          onSuccess: (res) =>
            res?.status && res.status !== 'JOINED'
              ? Alert.alert('Request sent', 'You are on the waitlist for this game.')
              : Alert.alert('You are in! 🎉', 'The organizer has been notified.'),
          onError: (e) =>
            Alert.alert(
              'Could not join',
              e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
            ),
        });
      }}
    />
  );
}
