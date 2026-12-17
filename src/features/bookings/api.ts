import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type {
  Booking,
  BookingListFilters,
  BookingQuote,
  BookingStatus,
  CancelBookingPayload,
  CreateBookingPayload,
  CreateBookingReviewPayload,
  Paginated,
  PaymentMethod,
  PaymentsModuleStatus,
  QuoteBookingPayload,
  RescheduleRequestPayload,
} from '@/lib/api';

/** Normalize a server booking regardless of naming drift (startsAt vs startTime…). */
export function mapBooking(raw: any): Booking {
  const startTime = raw.startTime ?? raw.startsAt;
  const endTime =
    raw.endTime ??
    raw.endsAt ??
    (startTime && raw.durationMinutes
      ? new Date(new Date(startTime).getTime() + raw.durationMinutes * 60_000).toISOString()
      : startTime);
  const venue = raw.venue ?? {
    id: raw.venueId ?? '',
    name: raw.venueName ?? '',
    address: raw.venueAddress ?? '',
    photos: [],
  };
  const price = raw.price ?? raw.totalPrice ?? raw.total ?? 0;
  const deposit = raw.deposit ?? raw.depositAmount ?? 0;
  return {
    id: raw.id ?? raw.bookingId,
    code: raw.code ?? raw.confirmationCode,
    venue: { id: venue.id, name: venue.name, address: venue.address ?? '', photos: venue.photos ?? [] },
    courtId: raw.courtId ?? raw.court?.id,
    courtName: raw.courtName ?? raw.court?.name,
    sport: raw.sport ?? raw.court?.sport ?? '',
    startTime,
    endTime,
    durationMinutes:
      raw.durationMinutes ??
      (startTime && endTime
        ? Math.round((new Date(endTime).getTime() - new Date(startTime).getTime()) / 60_000)
        : 60),
    players: raw.players ?? 0,
    status: String(raw.status ?? 'pending').toLowerCase() as BookingStatus,
    price,
    deposit,
    remaining: raw.remaining ?? Math.max(price - deposit, 0),
    currency: raw.currency ?? 'USD',
    cancellationPolicy: raw.cancellationPolicy ?? raw.policy,
    cancellationReason: raw.cancellationReason,
    refundStatus: raw.refundStatus ? String(raw.refundStatus).toLowerCase() as any : undefined,
    refundAmount: raw.refundAmount,
  };
}

export function useBookings(status?: BookingStatus, filters?: Omit<BookingListFilters, 'status'>) {
  return useQuery({
    queryKey: ['bookings', status ?? 'all', filters ?? null],
    // Backend expects uppercase status values (PENDING, CONFIRMED, …).
    queryFn: () =>
      api.get<Paginated<any>>('/bookings', {
        status: status?.toUpperCase(),
        from: filters?.from,
        limit: filters?.limit,
        cursor: filters?.cursor,
      }),
    select: (data) => (data.items ?? []).map(mapBooking),
  });
}

export function useBooking(id: string | undefined) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => api.get<any>(`/bookings/${id}`),
    select: mapBooking,
    enabled: !!id,
  });
}

/** Re-exported so booking screens can type their state without reaching into lib. */
export type { QuoteBookingPayload, CreateBookingPayload } from '@/lib/api';

/** Live price quote for the current selection (refetches when it changes). */
export function useBookingQuote(selection: QuoteBookingPayload | null) {
  return useQuery({
    queryKey: ['booking-quote', selection],
    queryFn: () => api.post<BookingQuote>('/bookings/quote', selection),
    enabled: !!selection,
    staleTime: 30_000,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateBookingPayload) =>
      mapBooking(await api.post<any>('/bookings', payload)),
    onSuccess: (booking) => {
      queryClient.setQueryData(['booking', booking.id], booking);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, ...payload }: CancelBookingPayload & { bookingId: string }) =>
      mapBooking(await api.post<any>(`/bookings/${bookingId}/cancellations`, payload)),
    onSuccess: (booking) => {
      queryClient.setQueryData(['booking', booking.id], booking);
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useRescheduleBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, ...payload }: RescheduleRequestPayload & { bookingId: string }) =>
      api.post<{ status: string }>(`/bookings/${bookingId}/reschedule-requests`, payload),
    onSuccess: (_data, { bookingId }) => {
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

/** Reviews are written against a completed booking (not the venue). */
export function useSubmitBookingReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, ...payload }: CreateBookingReviewPayload & { bookingId: string }) =>
      api.post(`/bookings/${bookingId}/reviews`, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

// --- payments ---

export function usePaymentsModuleStatus() {
  return useQuery({
    queryKey: ['payments', 'module-status'],
    queryFn: () => api.get<PaymentsModuleStatus>('/payments/module-status'),
    staleTime: Infinity,
  });
}

export function usePaymentMethods() {
  return useQuery({
    queryKey: ['payment-methods'],
    queryFn: () => api.get<{ items: PaymentMethod[] }>('/users/me/payment-methods'),
    select: (data) => data.items ?? [],
  });
}

/** Card creation is not exposed by the backend yet (`plannedEndpoints`). Delete only. */
export function useDeletePaymentMethod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/users/me/payment-methods/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payment-methods'] }),
  });
}

// --- formatting helpers shared by booking screens ---

export function formatBookingDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatBookingTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatBookingRange(booking: Booking): string {
  return `${formatBookingDate(booking.startTime)} • ${formatBookingTime(booking.startTime)}–${formatBookingTime(booking.endTime)}`;
}
