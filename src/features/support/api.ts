import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { CreateTicketPayload, Paginated, SupportTicket, TicketListFilters } from '@/lib/api';

export function useSupportTickets(filters: TicketListFilters = {}) {
  return useQuery({
    queryKey: ['support-tickets', filters],
    queryFn: () =>
      api.get<Paginated<SupportTicket>>('/support/tickets', {
        status: filters.status,
        scope: filters.scope,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => data.items ?? [],
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTicketPayload) =>
      api.post<SupportTicket>('/support/tickets', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['support-tickets'] }),
  });
}

/** DELETE removes a ticket — the server allows it only once the ticket is RESOLVED or CLOSED. */
export function useCloseTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/support/tickets/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['support-tickets'] }),
  });
}
