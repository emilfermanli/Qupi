import { useRouter } from 'expo-router';

import { useMyPlayerRequests } from '@/features/community/api';
import { MyActivityScreen } from '@/features/community/MyActivityScreen';
import { sportLabel } from '@/features/venues/api';
import { useAuth } from '@/lib/auth';

export default function MyPlayerRequests() {
  const router = useRouter();
  const { user } = useAuth();
  // Without the user id the "organized by me" half of the filter never matches.
  const { data: requests, isLoading } = useMyPlayerRequests(user?.id);

  return (
    <MyActivityScreen
      title="My Player Requests"
      loading={isLoading}
      emptyText={'No player requests yet.\nCreate one from a confirmed booking!'}
      items={(requests ?? []).map((r) => ({
        id: r.id,
        title: `${sportLabel(r.sport)} @ ${r.venueName}`,
        subtitle: `${r.playersJoined}/${r.playersNeeded} joined`,
        status: r.status,
      }))}
      onBack={() => router.back()}
      onOpenItem={(id) => router.push({ pathname: '/player-request', params: { id } })}
    />
  );
}
