import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, mapUserResponse } from '@/lib/api';
import type { NotificationPreference, PrivacySettings, User, UserStats } from '@/lib/api';

/** Profile counters. No dedicated endpoint — derived from /users/me, best-effort. */
export function useUserStats() {
  return useQuery({
    queryKey: ['users', 'me', 'stats'],
    queryFn: async () => {
      const me = await api.get<any>('/users/me');
      const u = me?.user ?? me;
      const s = u?.stats ?? u ?? {};
      return {
        bookings: s.bookings ?? s.bookingsCount ?? 0,
        games: s.games ?? s.gamesCount ?? 0,
        tournaments: s.tournaments ?? s.tournamentsCount ?? 0,
        reviews: s.reviews ?? s.reviewsCount ?? 0,
      } as UserStats;
    },
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (patch: Partial<User> & { avatarMediaId?: string }) => {
      // Backend PATCH /users/me/profile only accepts these fields.
      const body = {
        fullName: patch.name,
        username: patch.username,
        city: patch.city,
        bio: patch.bio,
        birthday: patch.birthday,
        avatarMediaId: patch.avatarMediaId,
      };
      return mapUserResponse(await api.patch<any>('/users/me/profile', body));
    },
  });
}

export function useUpdateSports() {
  return useMutation({
    // The real backend responds with ONLY `{ favoriteSports }` — never treat it
    // as a full user (that wiped the cached profile). Callers merge the result.
    mutationFn: async (sports: string[]) => {
      const res = await api.patch<any>('/users/me/preferences/sports', { sports });
      const echoed = res?.user?.favoriteSports ?? res?.favoriteSports;
      return (Array.isArray(echoed) && echoed.length ? echoed : sports) as string[];
    },
  });
}

/** No GET privacy endpoint in the backend — PATCH echoes the updated settings. */
export function useUpdatePrivacy() {
  return useMutation({
    mutationFn: (patch: Partial<PrivacySettings>) =>
      api.patch<PrivacySettings>('/users/me/privacy', patch),
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: ['users', 'me', 'notification-preferences'],
    queryFn: () =>
      api.get<{ items: NotificationPreference[] }>('/users/me/notification-preferences'),
    select: (data) => data.items ?? [],
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (preferences: NotificationPreference[]) =>
      api.patch('/users/me/notification-preferences', { preferences }),
    // Optimistic: toggles feel instant, the refetch reconciles with the server.
    onMutate: async (preferences) => {
      await queryClient.cancelQueries({ queryKey: ['users', 'me', 'notification-preferences'] });
      queryClient.setQueryData(['users', 'me', 'notification-preferences'], {
        items: preferences,
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['users', 'me', 'notification-preferences'] }),
  });
}

export function useUpdateSkills() {
  return useMutation({
    // Backend stores a single skill level enum (BEGINNER|INTERMEDIATE|ADVANCED|PRO),
    // not a per-sport map. Send the first chosen level until the UI is reworked.
    // Responds with ONLY `{ skillLevel }` — callers merge into the cached user.
    mutationFn: async (skills: Record<string, string>) => {
      const level = (Object.values(skills)[0] ?? 'beginner').toUpperCase();
      await api.patch<any>('/users/me/skill-level', { skillLevel: level });
      return skills;
    },
  });
}
