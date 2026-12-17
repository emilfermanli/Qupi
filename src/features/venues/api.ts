import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { AvailabilitySlot, Paginated, Review, Sport, Venue } from '@/lib/api';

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
          ? { key: c.sport, label: sportLabel(c.sport), venuesAvailable: c.venuesAvailable }
          : c,
      ),
    staleTime: Infinity,
  });
}

export function useVenues(filters: VenueFilters = {}) {
  return useQuery({
    queryKey: ['venues', filters],
    queryFn: () =>
      api.get<Paginated<Venue>>('/venues', {
        sport: filters.sport,
        q: filters.q,
        city: filters.city,
        lat: filters.lat,
        lng: filters.lng,
        distanceKm: filters.maxDistance, // server param name
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        amenities: filters.amenities?.join(','),
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => data.items ?? [],
  });
}

export function useVenue(id: string | undefined) {
  return useQuery({
    queryKey: ['venue', id],
    queryFn: () => api.get<Venue>(`/venues/${id}`),
    enabled: !!id,
  });
}

/** Normalize a server slot regardless of naming drift (startsAt vs startTime…). */
function mapSlot(raw: any, index: number): AvailabilitySlot {
  const startTime = raw.startTime ?? raw.startsAt;
  return {
    id: raw.id ?? raw.slotId ?? `${startTime}-${index}`,
    courtId: raw.courtId,
    courtName: raw.courtName ?? raw.court?.name,
    startTime,
    endTime: raw.endTime ?? raw.endsAt,
    price: raw.price ?? raw.pricePerSlot ?? 0,
    status:
      raw.status ??
      (raw.available === false || raw.isAvailable === false ? 'booked' : 'available'),
  };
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
      return rawSlots.map(mapSlot);
    },
    enabled: !!id,
  });
}

/** No public venue-reviews endpoint in the backend yet — venue detail shows reviewCount only. */
export function useVenueReviews(id: string | undefined) {
  return useQuery({
    queryKey: ['venue', id, 'reviews'],
    queryFn: async () => [] as Review[],
    enabled: !!id,
  });
}

export function useFavoriteVenues() {
  return useQuery({
    queryKey: ['saved-venues'],
    queryFn: () => api.get<{ items: Venue[] }>('/users/me/saved-venues'),
    select: (data) => data.items ?? [],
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
};

export function sportLabel(key: string): string {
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
