import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useUpdateSkills } from '@/features/profile/api';
import { SkillsScreen } from '@/features/profile/SkillsScreen';
import type { SkillLevel } from '@/features/profile/sportsCatalog';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function capitalize(s: string): SkillLevel {
  return (s.charAt(0).toUpperCase() + s.slice(1)) as SkillLevel;
}

export default function Skills() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const updateSkills = useUpdateSkills();

  const initial = Object.fromEntries(
    Object.entries(user?.skills ?? {}).map(([sport, level]) => [sport, capitalize(level as string)]),
  ) as Record<string, SkillLevel>;

  return (
    <SkillsScreen
      sports={user?.favoriteSports}
      initial={initial}
      onBack={() => router.back()}
      onSave={(levels) =>
        updateSkills.mutate(
          Object.fromEntries(Object.entries(levels).map(([k, v]) => [k, v.toLowerCase()])),
          {
            onSuccess: (skills) => {
              // Merge — the endpoint echoes only the skill level, not a full user.
              if (user) setUser({ ...user, skills: skills as typeof user.skills });
              router.back();
            },
            onError: (e) =>
              Alert.alert(
                'Could not save',
                e instanceof ApiError ? e.message : 'Something went wrong. Please try again.',
              ),
          },
        )
      }
    />
  );
}
