import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, toAppKey } from '@/lib/api';
import type {
  Booking,
  BookingListFilters,
  BookingQuote,
  BookingStatus,
  CancelBookingPayload,
  CancelBookingResult,
  CancellationQuote,
  CreateBookingPayload,
  CreateBookingReviewPayload,
  Paginated,
  PaymentMethod,
  PaymentsModuleStatus,
  QuoteBookingPayload,
  RescheduleRequestPayload,
} from '@/lib/api';

function policyText(rules: any): string | undefined {
  const hours = rules?.cancellationWindowHours;
  if (typeof hours !== 'number') return undefined;
  const late = rules?.lateCancellationRefundPercent;
  return `Free cancellation up to ${hours}h before the start.${
    typeof late === 'number' ? ` After that ${late}% of the amount paid is refunded.` : ''
  }`;
}

/**
 * Server booking shapes (verified live):
 *  - list item: `{ id, bookingCode, venue: { name, city, photo }, sport, startsAt, endsAt,
 *    status, paymentStatus, totalAmount, currency }`
 *  - detail / create: adds `durationMinutes, players, venue: { id, name, address, city },
 *    court: { id, name }, payment: { totalAmount, depositAmount, amountPaid, remainingAmount },
 *    policy: { price, rules }, review, rescheduleRequests, allowedActions`
 */
export function mapBooking(raw: any): Booking {
  const startTime = raw.startsAt ?? raw.startTime;
  const endTime =
    raw.endsAt ??
    raw.endTime ??
    (startTime && raw.durationMinutes
      ? new Date(new Date(startTime).getTime() + raw.durationMinutes * 60_000).toISOString()
      : startTime);
  const venue = raw.venue ?? {};
  const payment = raw.payment ?? {};
  const rules = raw.policy?.rules ?? {};
  const price = Number(payment.totalAmount ?? raw.totalAmount ?? raw.price ?? 0);
  const amountPaid = Number(payment.amountPaid ?? (raw.paymentStatus === 'PAID' ? price : 0));
  const status = toAppKey(raw.status ?? 'pending') as BookingStatus;
  const paymentStatus = raw.paymentStatus ? String(raw.paymentStatus).toUpperCase() : undefined;
  const refunded = paymentStatus === 'REFUNDED' || paymentStatus === 'PARTIALLY_REFUNDED';
  return {
    id: raw.id ?? raw.bookingId,
    code: raw.bookingCode ?? raw.code,
    venue: {
      id: venue.id ?? raw.venueId ?? '',
      name: venue.name ?? raw.venueName ?? '',
      address: venue.address ?? venue.city ?? '',
      photos: venue.photos ?? (venue.photo ? [venue.photo] : []),
    },
    courtId: raw.court?.id ?? raw.courtId,
    courtName: raw.court?.name ?? raw.courtName,
    sport: toAppKey(raw.sport),
    startTime,
    endTime,
    durationMinutes:
      raw.durationMinutes ??
      (startTime && endTime
        ? Math.round((new Date(endTime).getTime() - new Date(startTime).getTime()) / 60_000)
        : 60),
    players: raw.players ?? 0,
    status,
    price,
    deposit: amountPaid,
    remaining: Number(payment.remainingAmount ?? 0),
    currency: payment.currency ?? raw.currency ?? 'USD',
    cancellationPolicy: policyText(rules),
    cancellationReason: raw.cancellationReason ?? raw.cancellation?.reason ?? undefined,
    refundStatus: status === 'cancelled' ? (refunded ? 'processed' : 'none') : undefined,
    refundAmount: refunded ? Number(raw.refund?.amount ?? payment.refundedAmount ?? amountPaid) : undefined,
    paymentStatus,
    amountPaid,
    allowedActions: Array.isArray(raw.allowedActions) ? raw.allowedActions : undefined,
    hasReview: raw.review != null,
    cancellationWindowHours: rules.cancellationWindowHours,
    lateCancellationRefundPercent: rules.lateCancellationRefundPercent,
  };
}

/** Whether the server currently permits an action; falls back to status when the list shape omits it. */
export function canBookingDo(booking: Booking, action: 'CANCEL' | 'RESCHEDULE' | 'REVIEW'): boolean {
  if (booking.allowedActions) return booking.allowedActions.includes(action);
  if (action === 'REVIEW') return booking.status === 'completed' && !booking.hasReview;
  return booking.status === 'confirmed' || booking.status === 'pending';
}

/**
 * Refund preview from the booking's own policy rules (there is no quote endpoint;
 * the server computes the real refund when the cancellation is posted).
 */
export function estimateCancellation(booking: Booking): CancellationQuote | undefined {
  if (booking.cancellationWindowHours == null) return undefined;
  const paid = booking.amountPaid ?? booking.deposit;
  const hoursLeft = (new Date(booking.startTime).getTime() - Date.now()) / 3_600_000;
  const percent =
    hoursLeft >= booking.cancellationWindowHours ? 100 : booking.lateCancellationRefundPercent ?? 0;
  const refundAmount = Math.round(paid * percent) / 100;
  return {
    refundAmount,
    cancellationFee: Math.round((paid - refundAmount) * 100) / 100,
    currency: booking.currency,
    policy: booking.cancellationPolicy ?? '',
  };
}

/** `{ price: { subtotal, serviceFee, total, depositAmount, remainingAmount, currency }, available }` */
function mapQuote(raw: any): BookingQuote {
  const p = raw?.price ?? raw ?? {};
  const total = Number(p.total ?? 0);
  return {
    price: Number(p.subtotal ?? p.price ?? total),
    serviceFee: Number(p.serviceFee ?? 0),
    total,
    deposit: Number(p.depositAmount ?? total),
    remaining: Number(p.remainingAmount ?? 0),
    currency: p.currency ?? 'USD',
    available: raw?.available !== false,
  };
}

/**
 * `status` is a single server enum — tabs that span several statuses
 * ("Upcoming" = pending + confirmed + reschedule requested) fetch without it
 * and bucket client-side.
 */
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
    queryFn: async () => mapQuote(await api.post<any>('/bookings/quote', selection)),
    enabled: !!selection,
    staleTime: 30_000,
    // A 4xx here means "slot not bookable" — retrying won't change the answer.
    retry: false,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateBookingPayload) =>
      // Idempotency-Key is mandatory on this write (400 without it).
      mapBooking(await api.post<any>('/bookings', payload, { idempotent: true })),
    onSuccess: (_booking, payload) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      // The booked slot is gone — refresh the grid for anyone going back.
      queryClient.invalidateQueries({ queryKey: ['venue', payload.venueId, 'availability'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'me', 'stats'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    // Responds `{ cancelled, refund: { amount, percent, currency } }` — NOT a booking.
    mutationFn: async ({
      bookingId,
      ...payload
    }: CancelBookingPayload & { bookingId: string }): Promise<CancelBookingResult> => {
      const res = await api.post<any>(`/bookings/${bookingId}/cancellations`, payload, {
        idempotent: true,
      });
      return {
        cancelled: res?.cancelled !== false,
        refundAmount: Number(res?.refund?.amount ?? 0),
        refundPercent: Number(res?.refund?.percent ?? 0),
        currency: res?.refund?.currency ?? 'USD',
      };
    },
    onSuccess: (_res, { bookingId }) => {
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['venue'] });
      queryClient.invalidateQueries({ queryKey: ['player-requests'] });
    },
  });
}

export function useRescheduleBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, ...payload }: RescheduleRequestPayload & { bookingId: string }) =>
      api.post<{ id: string; status: string }>(`/bookings/${bookingId}/reschedule-requests`, payload, {
        idempotent: true,
      }),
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
      api.post(`/bookings/${bookingId}/reviews`, payload, { idempotent: true }),
    onSuccess: (_res, { bookingId }) => {
      queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['venue'] });
    },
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
