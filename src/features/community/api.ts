import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { FeedPayload, Paginated, PlayerRequest, Post, TeamRequest, Tournament } from '@/lib/api';
import { Colors } from '@/theme';

import type { OpenPlayItem } from './components/OpenPlayCard';
import type { TournamentEvent } from './components/TournamentEventCard';

// ---------------------------------------------------------------------------
// Defensive mappers — server field names may drift (startsAt vs startTime…).
// ---------------------------------------------------------------------------

export function mapPlayerRequest(raw: any): PlayerRequest {
  return {
    id: raw.id ?? raw.requestId,
    bookingId: raw.bookingId ?? '',
    organizer: raw.organizer ?? { id: raw.organizerId ?? '', name: raw.organizerName ?? 'Organizer' },
    sport: String(raw.sport ?? '').toLowerCase(),
    venueName: raw.venueName ?? raw.venue?.name ?? '',
    venueAddress: raw.venueAddress ?? raw.venue?.address,
    startTime: raw.startTime ?? raw.startsAt ?? new Date().toISOString(),
    playersNeeded: raw.playersNeeded ?? 0,
    playersJoined: raw.playersJoined ?? raw.joinedCount ?? 0,
    skillLevel: raw.skillLevel ? (String(raw.skillLevel).toLowerCase() as any) : undefined,
    position: raw.position,
    pricePerPerson: raw.pricePerPerson,
    currency: raw.currency ?? 'USD',
    description: raw.description,
    allowChat: raw.allowChat ?? true,
    status: String(raw.status ?? 'open').toLowerCase() as any,
    participants: raw.participants,
    hasJoined: raw.hasJoined ?? raw.joined,
  };
}

export function mapTournament(raw: any): Tournament {
  return {
    id: raw.id ?? raw.tournamentId,
    title: raw.title ?? raw.name ?? '',
    sport: String(raw.sport ?? '').toLowerCase(),
    format: raw.format,
    venueName: raw.venueName ?? raw.venue?.name ?? '',
    venueAddress: raw.venueAddress ?? raw.venue?.address,
    startTime: raw.startTime ?? raw.startsAt ?? new Date().toISOString(),
    entryFee: raw.entryFee ?? raw.fee ?? 0,
    currency: raw.currency ?? 'USD',
    prizePool: raw.prizePool ?? raw.prize,
    capacity: raw.capacity ?? raw.maxTeams ?? 0,
    joinedCount: raw.joinedCount ?? raw.registeredCount ?? 0,
    status: String(raw.status ?? 'open').toLowerCase() as any,
    organizerName: raw.organizerName ?? raw.organizer?.name,
    description: raw.description,
    requirements: raw.requirements,
    rulebookUrl: raw.rulebookUrl,
    hasJoined: raw.hasJoined ?? raw.registered,
  };
}

// ---------------------------------------------------------------------------
// Feed & posts (read-only — the backend exposes no comment/like endpoints)
// ---------------------------------------------------------------------------

export function useFeed(type?: string, page?: { limit?: number; cursor?: string }) {
  return useQuery({
    queryKey: ['feed', type ?? 'all', page ?? null],
    queryFn: () =>
      api.get<FeedPayload>('/community/feed', {
        type,
        limit: page?.limit,
        cursor: page?.cursor,
      }),
  });
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: ['post', id],
    queryFn: () => api.get<Post>(`/community/posts/${id}`),
    enabled: !!id,
  });
}

// ---------------------------------------------------------------------------
// Player requests
// ---------------------------------------------------------------------------

export interface PlayerRequestFilters {
  sport?: string;
  skillLevel?: string;
  /** Only games on this date (YYYY-MM-DD). */
  date?: string;
  /** Only games starting at/after this ISO datetime. */
  from?: string;
  limit?: number;
  cursor?: string;
}

export function usePlayerRequests(filters: PlayerRequestFilters = {}) {
  return useQuery({
    queryKey: ['player-requests', filters],
    queryFn: () =>
      api.get<Paginated<any>>('/player-requests', {
        sport: filters.sport,
        skillLevel: filters.skillLevel?.toUpperCase(),
        date: filters.date,
        from: filters.from,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => (data.items ?? []).map(mapPlayerRequest),
  });
}

export function usePlayerRequest(id: string | undefined) {
  return useQuery({
    queryKey: ['player-request', id],
    queryFn: () => api.get<any>(`/player-requests/${id}`),
    select: mapPlayerRequest,
    enabled: !!id,
  });
}

export interface CreatePlayerRequestPayload {
  bookingId: string;
  playersNeeded: number;
  skillLevel?: string;
  position?: string;
  pricePerPerson?: number;
  description?: string;
  contactMethod?: string;
  allowChat?: boolean;
}

export function useCreatePlayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePlayerRequestPayload) =>
      api.post<any>('/player-requests', {
        ...payload,
        skillLevel: payload.skillLevel?.toUpperCase(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['player-requests'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

export function useJoinPlayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<any>(`/player-requests/${id}/join`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['player-request', id] });
      queryClient.invalidateQueries({ queryKey: ['player-requests'] });
    },
  });
}

/** No /me/player-requests endpoint — derive "mine" from the public list. */
export function useMyPlayerRequests(myUserId?: string) {
  const query = usePlayerRequests();
  return {
    ...query,
    data: query.data?.filter((r) => r.hasJoined || r.organizer.id === myUserId),
  };
}

// ---------------------------------------------------------------------------
// Team requests (find an opposing team for a 1x1/2x2/3x3 match)
// ---------------------------------------------------------------------------

export function useTeamRequests(filters: { sport?: string } = {}) {
  return useQuery({
    queryKey: ['team-requests', filters],
    queryFn: () => api.get<Paginated<TeamRequest>>('/team-requests', { sport: filters.sport }),
    select: (data) => data.items ?? [],
  });
}

export interface CreateTeamRequestPayload {
  title: string;
  sport: string;
  teamSize: string;
  time: string;
  location: string;
  photoUri?: string;
  availability: string[];
  description?: string;
  contact?: string;
  allowChat: boolean;
}

export function useCreateTeamRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTeamRequestPayload) => api.post<TeamRequest>('/team-requests', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-requests'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Tournaments
// ---------------------------------------------------------------------------

export interface TournamentFilters {
  sport?: string;
  /** Only tournaments starting at/after this ISO datetime. */
  from?: string;
  limit?: number;
  cursor?: string;
}

/** `status` takes the server enum (DRAFT|PUBLISHED|REGISTRATION_CLOSED|COMPLETED|CANCELLED). */
export function useTournaments(status?: string, filters: TournamentFilters = {}) {
  return useQuery({
    queryKey: ['tournaments', status ?? 'all', filters],
    queryFn: () =>
      api.get<Paginated<any>>('/tournaments', {
        status: status?.toUpperCase(),
        sport: filters.sport,
        from: filters.from,
        limit: filters.limit,
        cursor: filters.cursor,
      }),
    select: (data) => (data.items ?? []).map(mapTournament),
  });
}

export function useTournament(id: string | undefined) {
  return useQuery({
    queryKey: ['tournament', id],
    queryFn: () => api.get<any>(`/tournaments/${id}`),
    select: mapTournament,
    enabled: !!id,
  });
}

export interface TournamentParticipant {
  fullName: string;
  phone?: string;
}

export function useRegisterTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      teamName,
      participants,
      paymentMethodId,
    }: {
      id: string;
      teamName?: string;
      participants: TournamentParticipant[];
      paymentMethodId?: string;
    }) =>
      api.post<any>(`/tournaments/${id}/registrations`, {
        teamName,
        participants,
        paymentMethodId,
      }),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tournament', id] });
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });
}

/** No /me/tournaments endpoint — derive "mine" from the public list. */
export function useMyTournaments() {
  const query = useTournaments();
  return { ...query, data: query.data?.filter((t) => t.hasJoined) };
}

// ---------------------------------------------------------------------------
// Presentation mapping (server entity -> existing card props)
// ---------------------------------------------------------------------------

const SPORT_BADGES: Record<string, { bg: string; color: string; icon: string }> = {
  football: { bg: 'rgba(25,190,34,0.9)', color: Colors.badgeGreenInk, icon: 'soccer' },
  basketball: { bg: 'rgba(94,246,230,0.9)', color: Colors.mintInk, icon: 'basketball' },
  tennis: { bg: 'rgba(76,227,70,0.9)', color: '#005306', icon: 'tennis-ball' },
  padel: { bg: 'rgba(255,127,80,0.9)', color: Colors.coralInk, icon: 'table-tennis' },
  volleyball: { bg: 'rgba(255,179,0,0.9)', color: '#5B4300', icon: 'volleyball' },
};

function sportBadge(sport: string) {
  return SPORT_BADGES[sport] ?? { bg: Colors.surfaceViolet, color: Colors.textBody, icon: 'trophy-outline' };
}

function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toTournamentEvent(t: Tournament): TournamentEvent {
  const badge = sportBadge(t.sport);
  return {
    id: t.id,
    sport: t.sport.toUpperCase(),
    sportBg: badge.bg,
    sportColor: badge.color,
    title: t.title,
    location: t.venueName,
    date: formatEventDate(t.startTime),
    price: t.entryFee > 0 ? `$${t.entryFee}` : 'Free Entry',
    prize: t.prizePool ?? '—',
    joined: `${t.joinedCount}/${t.capacity} Joined`,
    full: t.status === 'full',
  };
}

export function toOpenPlayItem(r: PlayerRequest): OpenPlayItem {
  const badge = sportBadge(r.sport);
  return {
    id: r.id,
    type: 'needPlayers',
    name: r.organizer.name,
    sport: r.sport.charAt(0).toUpperCase() + r.sport.slice(1),
    sportIcon: badge.icon as OpenPlayItem['sportIcon'],
    level: r.skillLevel ? r.skillLevel.charAt(0).toUpperCase() + r.skillLevel.slice(1) : 'Any level',
    when: formatEventDate(r.startTime),
    location: r.venueName,
    positions: r.position ? [r.position] : undefined,
    note: r.description ?? '',
  };
}
