import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type {
  AppNotification,
  NotificationAction,
  NotificationListFilters,
  Paginated,
} from '@/lib/api';

export function useNotifications(filters: NotificationListFilters = {}) {
  return useQuery({
    queryKey: ['notifications', filters],
    queryFn: () =>
      api.get<Paginated<AppNotification> & { unreadCount?: number }>('/notifications', {
        unread: filters.unread,
        includeArchived: filters.includeArchived,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => data.items ?? [],
  });
}

export function useUpdateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: NotificationAction }) =>
      api.patch<AppNotification>(`/notifications/${id}`, { action }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/notifications/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
