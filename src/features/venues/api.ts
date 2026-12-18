import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, mapVenue, toAppKey, toServerKey } from '@/lib/api';
import type { AvailabilitySlot, Paginated, Sport, Venue } from '@/lib/api';

export interface VenueFilters {
  sport?: string;
  q?: string;
  city?: string;
  lat?: number;
  lng?: number;
  maxDistance?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
  availability?: string;
  /** Client-side only — the server has no sort param. */
  sort?: string;
  limit?: number;
  cursor?: string;
}

export function useSports() {
  return useQuery({
    queryKey: ['sports'],
    // Real path: GET /sports/categories → { categories: [{ sport: "PADEL", venuesAvailable: 2 }] }
    queryFn: () => api.get<{ categories: any[] }>('/sports/categories'),
    select: (data): Sport[] =>
      (data.categories ?? []).map((c: any) =>
        typeof c?.sport === 'string'
          ? { key: toAppKey(c.sport), label: sportLabel(c.sport), venuesAvailable: c.venuesAvailable }
          : c,
      ),
    staleTime: Infinity,
  });
}

export function useVenues(filters: VenueFilters = {}) {
  return useQuery({
    queryKey: ['venues', filters],
    queryFn: () =>
      api.get<Paginated<any>>('/venues', {
        // Server enums are uppercase — `sport=football` matches nothing.
        sport: filters.sport ? toServerKey(filters.sport) : undefined,
        q: filters.q,
        city: filters.city,
        lat: filters.lat,
        lng: filters.lng,
        // Radius only makes sense (and is only honoured) with a reference point.
        distanceKm: filters.lat != null && filters.lng != null ? filters.maxDistance : undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        amenities: filters.amenities?.length
          ? filters.amenities.map(toServerKey).join(',')
          : undefined,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data): Venue[] => (data.items ?? []).map(mapVenue),
  });
}

export function useVenue(id: string | undefined) {
  return useQuery({
    queryKey: ['venue', id],
    queryFn: () => api.get<any>(`/venues/${id}`),
    select: mapVenue,
    enabled: !!id,
  });
}

/**
 * Server slot: `{ courtId, courtName, sport, startsAt, endsAt, status: "AVAILABLE", price, currency }`.
 * There is no slot id — court + start time identifies it. `price` already covers
 * the requested `durationMinutes`.
 */
function mapSlot(raw: any, index: number): AvailabilitySlot {
  const startTime = raw.startsAt ?? raw.startTime;
  const status = toAppKey(raw.status ?? (raw.available === false ? 'booked' : 'available'));
  return {
    id: raw.id ?? raw.slotId ?? `${raw.courtId ?? 'court'}|${startTime ?? index}`,
    courtId: raw.courtId,
    courtName: raw.courtName ?? raw.court?.name,
    startTime,
    endTime: raw.endsAt ?? raw.endTime,
    price: Number(raw.price ?? 0),
    status: status === 'available' ? 'available' : status === 'blocked' ? 'blocked' : 'booked',
  };
}

/** Local calendar day as YYYY-MM-DD (toISOString() would shift it to UTC). */
export function localDateKey(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function useVenueAvailability(
  id: string | undefined,
  date: string,
  courtId?: string,
  durationMinutes?: number,
) {
  return useQuery({
    queryKey: ['venue', id, 'availability', date, courtId ?? null, durationMinutes ?? null],
    queryFn: () =>
      api.get<any>(`/venues/${id}/availability`, { date, courtId, durationMinutes }),
    // Server may return {slots:[...]}, {items:[...]} or a bare array.
    select: (data): AvailabilitySlot[] => {
      const rawSlots = Array.isArray(data) ? data : data?.slots ?? data?.items ?? [];
      const now = Date.now();
      return (rawSlots.map(mapSlot) as AvailabilitySlot[]).filter(
        // Slots that already started can't be booked — don't offer them.
        (s) => !s.startTime || new Date(s.startTime).getTime() > now,
      );
    },
    enabled: !!id,
  });
}

/** Reviews ride along on GET /venues/{id} — shares the venue query cache. */
export function useVenueReviews(id: string | undefined) {
  const query = useVenue(id);
  return { ...query, data: query.data?.reviews ?? [] };
}

export function useFavoriteVenues() {
  return useQuery({
    queryKey: ['saved-venues'],
    queryFn: () => api.get<{ items: any[] }>('/users/me/saved-venues'),
    select: (data): Venue[] => (data.items ?? []).map((v) => ({ ...mapVenue(v), isFavorite: true })),
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ venueId, isFavorite }: { venueId: string; isFavorite: boolean }) =>
      isFavorite
        ? api.delete<void>(`/users/me/saved-venues/${venueId}`)
        : api.post<void>(`/users/me/saved-venues/${venueId}`),
    onSettled: (_data, _err, { venueId }) => {
      queryClient.invalidateQueries({ queryKey: ['saved-venues'] });
      queryClient.invalidateQueries({ queryKey: ['venue', venueId] });
      queryClient.invalidateQueries({ queryKey: ['venues'] });
      queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Presentation helpers — map server entities onto existing card props.
// ---------------------------------------------------------------------------

const SPORT_LABELS: Record<string, string> = {
  football: 'Football',
  basketball: 'Basketball',
  tennis: 'Tennis',
  padel: 'Padel',
  volleyball: 'Volleyball',
  badminton: 'Badminton',
  gym: 'Gym',
  swimming: 'Swimming',
  tabletennis: 'Table Tennis',
  running: 'Running',
};

export function sportLabel(key: string | undefined): string {
  if (!key) return '';
  // The real backend sends sport keys in UPPERCASE ("FOOTBALL").
  const k = key.toLowerCase();
  return SPORT_LABELS[k] ?? k.charAt(0).toUpperCase() + k.slice(1);
}

/** "Basketball, Tennis • 1.2 km" meta line used across venue cards. */
export function venueMeta(venue: Venue): string {
  const sports = venue.sports.slice(0, 2).map(sportLabel).join(', ');
  return venue.distanceKm != null ? `${sports} • ${venue.distanceKm} km` : sports;
}

export function venuePrice(venue: Venue): string {
  return `$${venue.priceFrom}`;
}
