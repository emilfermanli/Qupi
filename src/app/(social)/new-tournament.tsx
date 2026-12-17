import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { CreateTournamentScreen } from '@/features/create/CreateTournamentScreen';

export default function NewTournament() {
  const router = useRouter();

  return (
    <CreateTournamentScreen
      onBack={() => router.back()}
      onPublish={() =>
        // The backend has no player-facing tournament-creation endpoint yet —
        // tournaments are published by venues/organizers.
        Alert.alert(
          'Coming soon',
          'Hosting your own tournament is not available yet. Venues and organizers publish tournaments for now — check the Community tab!',
          [{ text: 'OK', onPress: () => router.back() }],
        )
      }
    />
  );
}
