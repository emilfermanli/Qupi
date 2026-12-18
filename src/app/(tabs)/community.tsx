import { useRouter } from 'expo-router';

import {
  toOpenPlayItem,
  toTournamentEvent,
  useFeed,
  usePlayerRequests,
  useTournaments,
} from '@/features/community/api';
import { CommunityScreen } from '@/features/community/CommunityScreen';

export default function Community() {
  const router = useRouter();
  const { data: feed } = useFeed();
  const { data: tournaments } = useTournaments();
  const { data: playerRequests } = usePlayerRequests();

  return (
    <CommunityScreen
      posts={feed?.posts ?? []}
      tournaments={(tournaments ?? []).map(toTournamentEvent)}
      // Games that already started (status "closed") are history, not open play.
      openPlay={(playerRequests ?? []).filter((r) => r.status !== 'closed').map(toOpenPlayItem)}
      onCreate={() => router.push('/create')}
      onOpenPost={(id) => router.push({ pathname: '/post', params: { id } })}
      onOpenTournament={(id) => router.push({ pathname: '/tournament', params: { id } })}
      onOpenPlayerRequest={(id) => router.push({ pathname: '/player-request', params: { id } })}
      onOpenBookings={() => router.push('/bookings')}
      onOpenNotifications={() => router.push('/notifications')}
      onOpenMessages={() => router.push('/inbox')}
    />
  );
}
