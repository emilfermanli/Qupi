import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { Conversation, Message, Paginated, SendMessagePayload } from '@/lib/api';
import { useAuth } from '@/lib/auth';

/**
 * Conversation/message item shapes are not documented in Swagger and the live
 * lists are empty, so these mappers accept the common spellings.
 */
function mapMessage(raw: any, myUserId?: string): Message {
  const senderId = raw?.senderId ?? raw?.sender?.id ?? raw?.authorId ?? raw?.author?.id ?? '';
  return {
    id: raw?.id ?? `${senderId}-${raw?.createdAt ?? ''}`,
    conversationId: raw?.conversationId ?? undefined,
    senderId,
    senderName: raw?.senderName ?? raw?.sender?.name ?? raw?.author?.name ?? undefined,
    body: raw?.body ?? raw?.text ?? '',
    attachments: Array.isArray(raw?.attachments) ? raw.attachments : undefined,
    createdAt: raw?.createdAt ?? raw?.sentAt ?? '',
    mine: raw?.mine ?? raw?.isMine ?? (!!myUserId && senderId === myUserId),
  };
}

function mapConversation(raw: any, myUserId?: string): Conversation {
  const participants = Array.isArray(raw?.participants)
    ? raw.participants
        .map((p: any) => ({
          id: p?.id ?? p?.userId ?? '',
          name: p?.name ?? p?.fullName ?? '',
          avatarUrl: p?.avatarUrl ?? undefined,
        }))
        // Show the other side first so it titles the row.
        .sort((a: any, b: any) => Number(a.id === myUserId) - Number(b.id === myUserId))
    : undefined;
  return {
    id: raw?.id,
    title: raw?.title ?? raw?.name ?? undefined,
    participants,
    lastMessage: raw?.lastMessage ? mapMessage(raw.lastMessage, myUserId) : undefined,
    unreadCount: raw?.unreadCount ?? 0,
    updatedAt: raw?.updatedAt ?? raw?.lastMessageAt ?? raw?.lastMessage?.createdAt ?? undefined,
  };
}

export function useConversations() {
  const { user } = useAuth();
  const myId = user?.id;
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get<{ items: any[] }>('/conversations'),
    select: (data) => (data.items ?? []).map((c) => mapConversation(c, myId)),
  });
}

export function useMessages(
  conversationId: string | undefined,
  filters?: { limit?: number; cursor?: string },
) {
  const { user } = useAuth();
  const myId = user?.id;
  return useQuery({
    queryKey: ['messages', conversationId, filters ?? null],
    queryFn: () =>
      api.get<Paginated<any>>(`/conversations/${conversationId}/messages`, {
        limit: filters?.limit,
        cursor: filters?.cursor,
      }),
    select: (data) =>
      (data.items ?? [])
        .map((m) => mapMessage(m, myId))
        // Chat renders oldest → newest regardless of the server's page order.
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    enabled: !!conversationId,
  });
}

export function useSendMessage(conversationId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendMessagePayload) =>
      api.post<Message>(`/conversations/${conversationId}/messages`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
