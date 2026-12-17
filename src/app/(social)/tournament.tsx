import { useLocalSearchParams, useRouter } from 'expo-router';

import { useTournament } from '@/features/community/api';
import { TournamentDetailsScreen } from '@/features/community/TournamentDetailsScreen';
import { sportLabel } from '@/features/venues/api';

export default function TournamentDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: tournament, isLoading } = useTournament(id);

  return (
    <TournamentDetailsScreen
      tournament={tournament}
      loading={isLoading}
      sportLabel={sportLabel}
      onBack={() => router.back()}
      onJoin={() => router.push({ pathname: '/join-tournament', params: { id: id ?? '' } })}
    />
  );
}
