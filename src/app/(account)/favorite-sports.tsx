import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useUpdateSports } from '@/features/profile/api';
import { FavoriteSportsScreen } from '@/features/profile/FavoriteSportsScreen';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function FavoriteSports() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const updateSports = useUpdateSports();

  return (
    <FavoriteSportsScreen
      initial={user?.favoriteSports ?? []}
      onBack={() => router.back()}
      onSave={(keys) =>
        updateSports.mutate(keys, {
          onSuccess: (sports) => {
            // Merge — the endpoint echoes only the sports list, not a full user.
            if (user) setUser({ ...user, favoriteSports: sports });
            router.back();
          },
          onError: (e) =>
            Alert.alert(
              'Could not save',
              e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
            ),
        })
      }
    />
  );
}
