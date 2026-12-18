import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type {
  AppNotification,
  NotificationAction,
  NotificationListFilters,
  Paginated,
} from '@/lib/api';

/** Item shape is undocumented (and the live list is empty) — accept the common spellings. */
function mapNotification(raw: any): AppNotification {
  const status = String(raw?.status ?? '').toUpperCase();
  return {
    id: raw?.id,
    type: raw?.type ?? raw?.category ?? undefined,
    title: raw?.title ?? raw?.subject ?? 'Notification',
    body: raw?.body ?? raw?.message ?? undefined,
    read: raw?.read ?? raw?.isRead ?? (raw?.readAt != null || status === 'READ'),
    archived: raw?.archived ?? (raw?.archivedAt != null || status === 'ARCHIVED'),
    createdAt: raw?.createdAt ?? '',
    data: raw?.data ?? raw?.payload ?? undefined,
  };
}

export function useNotifications(filters: NotificationListFilters = {}) {
  return useQuery({
    queryKey: ['notifications', filters],
    queryFn: () =>
      api.get<Paginated<any> & { unreadCount?: number }>('/notifications', {
        unread: filters.unread,
        includeArchived: filters.includeArchived,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => (data.items ?? []).map(mapNotification),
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
