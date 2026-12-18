import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, toAppKey, toServerKey } from '@/lib/api';
import type {
  Comment,
  FeedPayload,
  Paginated,
  PlayerRequest,
  Post,
  TeamRequest,
  Tournament,
} from '@/lib/api';
import { Colors } from '@/theme';

import type { OpenPlayItem } from './components/OpenPlayCard';
import type { TournamentEvent } from './components/TournamentEventCard';

// ---------------------------------------------------------------------------
// Mappers — server shapes verified against the live backend.
// ---------------------------------------------------------------------------

const person = (raw: any, fallback = '') => ({
  id: raw?.id ?? '',
  name: raw?.name ?? raw?.fullName ?? fallback,
  avatarUrl: raw?.avatarUrl ?? undefined,
});

/**
 * list / feed item: `{ id, sport, description, status, playersNeeded, spotsLeft, startsAt,
 *   venueName, organizer?: { id, name }, myStatus }` (feed + home items carry no organizer)
 * detail / create: adds `skillLevel, position, pricePerPerson, currency, endsAt,
 *   venue: { id, name, address, city }, participants: [{ id, name, status }],
 *   viewer: { isOrganizer, myStatus, canJoin }`
 * status: PUBLISHED (open) | WAITLIST_OPEN (all spots taken) | anything else = closed
 */
export function mapPlayerRequest(raw: any): PlayerRequest {
  const playersNeeded = Number(raw.playersNeeded ?? 0);
  const spotsLeft = typeof raw.spotsLeft === 'number' ? raw.spotsLeft : undefined;
  const serverStatus = String(raw.status ?? 'PUBLISHED').toUpperCase();
  const startTime = raw.startsAt ?? raw.startTime ?? '';
  const started = startTime ? new Date(startTime).getTime() <= Date.now() : false;
  const myStatus = raw.viewer?.myStatus ?? raw.myStatus ?? null;
  const hasJoined = myStatus != null && !['LEFT', 'CANCELLED', 'REJECTED', 'REMOVED'].includes(String(myStatus).toUpperCase());
  const status: PlayerRequest['status'] = started
    ? 'closed'
    : serverStatus === 'PUBLISHED' || serverStatus === 'OPEN'
      ? spotsLeft === 0
        ? 'full'
        : 'open'
      : serverStatus === 'WAITLIST_OPEN' || serverStatus === 'FULL'
        ? 'full'
        : 'closed';
  return {
    id: raw.id ?? raw.requestId,
    bookingId: raw.bookingId ?? '',
    organizer: person(raw.organizer, 'Organizer'),
    sport: toAppKey(raw.sport),
    venueName: raw.venueName ?? raw.venue?.name ?? '',
    venueAddress: raw.venueAddress ?? raw.venue?.address ?? undefined,
    startTime,
    playersNeeded,
    playersJoined:
      spotsLeft != null
        ? Math.max(playersNeeded - spotsLeft, 0)
        : Number(raw.playersJoined ?? raw.joinedCount ?? 0),
    skillLevel: raw.skillLevel ? (toAppKey(raw.skillLevel) as PlayerRequest['skillLevel']) : undefined,
    position: raw.position ?? undefined,
    pricePerPerson: raw.pricePerPerson ?? undefined,
    currency: raw.currency ?? 'USD',
    description: raw.description ?? undefined,
    allowChat: raw.allowChat ?? true,
    status,
    participants: Array.isArray(raw.participants) ? raw.participants.map((p: any) => person(p)) : undefined,
    hasJoined,
    isOrganizer: raw.viewer?.isOrganizer ?? undefined,
    canJoin: raw.viewer?.canJoin ?? undefined,
  };
}

/**
 * list: `{ id, name, sport, format, startsAt, endsAt, entryType, entryFee, currency, prizePool,
 *   capacity, registeredCount, spotsLeft, status, venue: { id, name, city }, myStatus }`
 * detail: adds `description, organizerName, rulesUrl, venue.address, teams, myRegistration`
 * status: DRAFT | PUBLISHED | REGISTRATION_CLOSED | COMPLETED | CANCELLED
 */
export function mapTournament(raw: any): Tournament {
  const currency = raw.currency ?? 'USD';
  const startTime = raw.startsAt ?? raw.startTime ?? '';
  const endTime = raw.endsAt ?? raw.endTime ?? startTime;
  const now = Date.now();
  const serverStatus = String(raw.status ?? 'PUBLISHED').toUpperCase();
  const spotsLeft = typeof raw.spotsLeft === 'number' ? raw.spotsLeft : undefined;
  // The server refuses registration once the tournament has started, even while PUBLISHED.
  const status: Tournament['status'] =
    serverStatus === 'COMPLETED' || (endTime && new Date(endTime).getTime() < now)
      ? 'finished'
      : serverStatus !== 'PUBLISHED' || (startTime && new Date(startTime).getTime() <= now)
        ? 'closed'
        : spotsLeft === 0
          ? 'full'
          : 'open';
  const prize = raw.prizePool ?? raw.prize;
  return {
    id: raw.id ?? raw.tournamentId,
    title: raw.name ?? raw.title ?? '',
    sport: toAppKey(raw.sport),
    format: raw.format ?? undefined,
    venueName: raw.venue?.name ?? raw.venueName ?? '',
    venueAddress: raw.venue?.address ?? raw.venue?.city ?? raw.venueAddress ?? undefined,
    startTime,
    entryFee: Number(raw.entryFee ?? 0),
    currency,
    prizePool:
      typeof prize === 'number' ? (prize > 0 ? `$${prize.toLocaleString()}` : undefined) : prize ?? undefined,
    capacity: Number(raw.capacity ?? 0),
    joinedCount: Number(raw.registeredCount ?? raw.joinedCount ?? 0),
    status,
    organizerName: raw.organizerName ?? raw.organizer?.name ?? undefined,
    description: raw.description ?? undefined,
    requirements: Array.isArray(raw.requirements) ? raw.requirements : undefined,
    rulebookUrl: raw.rulesUrl ?? raw.rulebookUrl ?? undefined,
    hasJoined: raw.myRegistration != null || raw.myStatus != null,
    entryType: raw.entryType ?? undefined,
    spotsLeft,
  };
}

function mapComment(raw: any, index: number): Comment {
  return {
    id: raw?.id ?? String(index),
    authorName: raw?.author?.name ?? raw?.authorName ?? 'Player',
    authorAvatarUrl: raw?.author?.avatarUrl ?? undefined,
    text: raw?.body ?? raw?.text ?? '',
    createdAt: raw?.createdAt ?? '',
  };
}

/**
 * `{ id, type, body, media: [], likeCount, commentCount, author: { id, name, username },
 *   createdAt }` — the detail response adds `comments: []`.
 */
export function mapPost(raw: any): Post {
  const firstMedia = Array.isArray(raw?.media) ? raw.media[0] : undefined;
  return {
    id: raw.id,
    type: raw.type ?? undefined,
    authorName: raw.author?.name ?? raw.authorName ?? 'Qupi',
    authorAvatarUrl: raw.author?.avatarUrl ?? raw.authorAvatarUrl ?? undefined,
    venueId: raw.venue?.id ?? raw.venueId ?? undefined,
    title: raw.title ?? undefined,
    text: raw.body ?? raw.text ?? '',
    imageUrl: typeof firstMedia === 'string' ? firstMedia : firstMedia?.url ?? raw.imageUrl ?? undefined,
    likeCount: Number(raw.likeCount ?? 0),
    commentCount: Number(raw.commentCount ?? 0),
    likedByMe: raw.likedByMe ?? raw.viewer?.liked ?? undefined,
    createdAt: raw.createdAt ?? '',
    comments: Array.isArray(raw.comments) ? raw.comments.map(mapComment) : undefined,
  };
}

// ---------------------------------------------------------------------------
// Feed & posts (read-only — the backend exposes no comment/like endpoints)
// ---------------------------------------------------------------------------

export function useFeed(type?: string, page?: { limit?: number; cursor?: string }) {
  return useQuery({
    queryKey: ['feed', type ?? 'all', page ?? null],
    queryFn: () =>
      api.get<any>('/community/feed', {
        type,
        limit: page?.limit,
        cursor: page?.cursor,
      }),
    select: (data): FeedPayload => ({
      posts: (data?.posts ?? []).map(mapPost),
      lookingForPlayers: (data?.lookingForPlayers ?? []).map(mapPlayerRequest),
      page: data?.page,
    }),
  });
}

export function usePost(id: string | undefined) {
  return useQuery({
    queryKey: ['post', id],
    queryFn: () => api.get<any>(`/community/posts/${id}`),
    select: mapPost,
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
        sport: filters.sport ? toServerKey(filters.sport) : undefined,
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
}

export function useCreatePlayerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePlayerRequestPayload) =>
      // The server whitelists body fields — anything extra (e.g. allowChat) is a 400.
      api.post<any>('/player-requests', {
        bookingId: payload.bookingId,
        playersNeeded: payload.playersNeeded,
        skillLevel: payload.skillLevel?.toUpperCase(),
        position: payload.position || undefined,
        pricePerPerson: payload.pricePerPerson,
        description: payload.description || undefined,
        contactMethod: payload.contactMethod || undefined,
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
    // Responds `{ joined, status: "JOINED", spotsLeft }`.
    mutationFn: (id: string) =>
      api.post<{ joined: boolean; status: string; spotsLeft: number }>(`/player-requests/${id}/join`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['player-request', id] });
      queryClient.invalidateQueries({ queryKey: ['player-requests'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

/** No /me/player-requests endpoint — derive "mine" from the public list. */
export function useMyPlayerRequests(myUserId?: string) {
  const query = usePlayerRequests({ limit: 100 });
  return {
    ...query,
    data: query.data?.filter((r) => r.hasJoined || (!!myUserId && r.organizer.id === myUserId)),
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
        sport: filters.sport ? toServerKey(filters.sport) : undefined,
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

/** TeamParticipantDto — `name` is the only accepted field besides an optional `userId`. */
export interface TournamentParticipant {
  name: string;
  userId?: string;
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
      // Idempotency-Key is mandatory on this write (400 without it).
      api.post<any>(
        `/tournaments/${id}/registrations`,
        { teamName: teamName || undefined, participants, paymentMethodId },
        { idempotent: true },
      ),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tournament', id] });
      queryClient.invalidateQueries({ queryKey: ['tournaments'] });
    },
  });
}

/** No /me/tournaments endpoint — derive "mine" from the public list. */
export function useMyTournaments() {
  const query = useTournaments(undefined, { limit: 100 });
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
    full: t.status !== 'open',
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
