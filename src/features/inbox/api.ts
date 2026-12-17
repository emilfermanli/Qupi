import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { Conversation, Message, Paginated, SendMessagePayload } from '@/lib/api';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => api.get<{ items: Conversation[] }>('/conversations'),
    select: (data) => data.items ?? [],
  });
}

export function useMessages(
  conversationId: string | undefined,
  filters?: { limit?: number; cursor?: string },
) {
  return useQuery({
    queryKey: ['messages', conversationId, filters ?? null],
    queryFn: () =>
      api.get<Paginated<Message>>(`/conversations/${conversationId}/messages`, {
        limit: filters?.limit,
        cursor: filters?.cursor,
      }),
    select: (data) => data.items ?? [],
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
