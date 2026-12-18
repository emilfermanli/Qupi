import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, mapUserResponse, toServerKey } from '@/lib/api';
import type {
  NotificationPreference,
  PrivacySettings,
  SkillLevelKey,
  User,
  UserStats,
} from '@/lib/api';

/**
 * Profile counters. `/users/me` carries no stats and there is no stats endpoint,
 * so they are counted from the user's own lists (first 100 of each).
 */
export function useUserStats() {
  return useQuery({
    queryKey: ['users', 'me', 'stats'],
    queryFn: async (): Promise<UserStats> => {
      const [bookings, requests, tournaments] = await Promise.all([
        api.get<{ items?: any[] }>('/bookings', { limit: 100 }),
        api.get<{ items?: any[] }>('/player-requests', { limit: 100 }),
        api.get<{ items?: any[] }>('/tournaments', { limit: 100 }),
      ]);
      const bookingItems = bookings.items ?? [];
      return {
        bookings: bookingItems.filter((b) => b.status !== 'CANCELLED').length,
        // Community games the user joined (player requests).
        games: (requests.items ?? []).filter((r) => r.myStatus != null).length,
        tournaments: (tournaments.items ?? []).filter((t) => t.myStatus != null).length,
        reviews: 0,
      };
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
      // Server sport enums are uppercase; it stores whatever casing it is sent.
      await api.patch<any>('/users/me/preferences/sports', { sports: sports.map(toServerKey) });
      return sports;
    },
  });
}

/** No GET privacy endpoint in the backend — PATCH echoes the updated settings. */
export function useUpdatePrivacy() {
  return useMutation({
    // Responds `{ privacy: { ...changed fields } }`.
    mutationFn: async (patch: Partial<PrivacySettings>) => {
      const res = await api.patch<any>('/users/me/privacy', patch);
      return (res?.privacy ?? res ?? {}) as Partial<PrivacySettings>;
    },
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

/** The backend stores ONE global level (BEGINNER | INTERMEDIATE | ADVANCED | PRO). */
export function useUpdateSkillLevel() {
  return useMutation({
    // Responds with ONLY `{ skillLevel }` — callers merge into the cached user.
    mutationFn: async (level: SkillLevelKey) => {
      await api.patch<any>('/users/me/skill-level', { skillLevel: toServerKey(level) });
      return level;
    },
  });
}
