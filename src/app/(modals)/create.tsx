import { useRouter } from 'expo-router';

import { CreateMenuScreen } from '@/features/create/CreateMenuScreen';

export default function Create() {
  const router = useRouter();
  return (
    <CreateMenuScreen
      onClose={() => router.back()}
      onFindPlayers={() => router.replace('/new-player-request')}
      onFindTeam={() => router.replace('/new-team-request')}
      onHostTournament={() => router.replace('/new-tournament')}
    />
  );
}
