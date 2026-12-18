import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useUpdateSkillLevel } from '@/features/profile/api';
import { SkillsScreen } from '@/features/profile/SkillsScreen';
import type { SkillLevel } from '@/features/profile/sportsCatalog';
import { ApiError, type SkillLevelKey } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function capitalize(s: string): SkillLevel {
  return (s.charAt(0).toUpperCase() + s.slice(1)) as SkillLevel;
}

export default function Skills() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const updateSkillLevel = useUpdateSkillLevel();

  return (
    <SkillsScreen
      initial={user?.skillLevel ? capitalize(user.skillLevel) : undefined}
      saving={updateSkillLevel.isPending}
      onBack={() => router.back()}
      onSave={(level) =>
        updateSkillLevel.mutate(level.toLowerCase() as SkillLevelKey, {
          onSuccess: (skillLevel) => {
            // Merge — the endpoint echoes only the skill level, not a full user.
            if (user) setUser({ ...user, skillLevel });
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
