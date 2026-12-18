/**
 * In-memory mock backend used while `EXPO_PUBLIC_API_URL` is empty or points
 * at *.example.com. Mirrors the REAL Qupi contract (paths + shapes verified
 * against the live Swagger and captured responses on 2026-07-06), so swapping
 * between mock and production is an env change only.
 *
 * Responses here are the UNWRAPPED `data` payloads (the real client strips
 * the `{ data, meta }` envelope before callers see it).
 */
import type {
  AvailabilitySlot,
  Booking,
  BookingQuote,
  Conversation,
  Court,
  FeedPayload,
  HomePayload,
  Message,
  AppNotification,
  NotificationPreference,
  Paginated,
  PaymentMethod,
  PaymentsModuleStatus,
  PlayerRequest,
  Post,
  PrivacySettings,
  Sport,
  SupportTicket,
  TeamRequest,
  Tournament,
  Venue,
} from './types';

const LATENCY_MS = 300;
const delay = () => new Promise((r) => setTimeout(r, LATENCY_MS));

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

/** Server-shaped user (fullName, roles, single skillLevel) — mapUser normalizes it. */
const user: any = {
  id: 'u1',
  fullName: 'Jalal Aliyev',
  username: 'jalal',
  email: 'jalal@example.com',
  phone: '+994501234567',
  roles: ['PLAYER'],
  status: 'ACTIVE',
  phoneVerified: true,
  city: 'Baku',
  timezone: 'Asia/Baku',
  birthday: null,
  bio: 'Weekend footballer, weekday dreamer.',
  favoriteSports: ['football', 'basketball', 'tennis'],
  skillLevel: 'INTERMEDIATE',
};

const SPORTS: Sport[] = [
  { key: 'football', label: 'Football' },
  { key: 'basketball', label: 'Basketball' },
  { key: 'tennis', label: 'Tennis' },
  { key: 'padel', label: 'Padel' },
  { key: 'volleyball', label: 'Volleyball' },
  { key: 'badminton', label: 'Badminton' },
];

const courtsByVenue: Record<string, Court[]> = {
  'olympic-star': [
    { id: 'c1', name: 'Pitch 1', sport: 'football', capacity: 10, pricePerHour: 40 },
    { id: 'c2', name: 'Court A', sport: 'basketball', capacity: 10, pricePerHour: 25 },
    { id: 'c3', name: 'Court T1', sport: 'tennis', capacity: 4, pricePerHour: 30 },
  ],
  'sea-breeze': [
    { id: 'c4', name: 'Court 1', sport: 'tennis', capacity: 4, pricePerHour: 30 },
    { id: 'c5', name: 'Padel P1', sport: 'padel', capacity: 4, pricePerHour: 35 },
  ],
  'elite-arena': [
    { id: 'c6', name: 'Main Pitch', sport: 'football', capacity: 14, pricePerHour: 50 },
    { id: 'c7', name: 'Volley 1', sport: 'volleyball', capacity: 12, pricePerHour: 30 },
  ],
  'urban-arena': [{ id: 'c8', name: 'Pitch 4', sport: 'football', capacity: 10, pricePerHour: 20 }],
};

const venues: Venue[] = [
  {
    id: 'olympic-star',
    name: 'Olympic Star Baku',
    description:
      'Premium indoor complex with pro-grade courts, full lighting and a lounge cafe. Popular for evening 5v5 games.',
    address: '28 May St. 4, Baku',
    city: 'Baku',
    distanceKm: 1.2,
    photos: [],
    sports: ['basketball', 'tennis', 'football'],
    amenities: ['wifi', 'showers', 'cafe', 'parking'],
    courts: courtsByVenue['olympic-star'],
    rating: 4.8,
    reviewCount: 124,
    priceFrom: 25,
    currency: 'USD',
    verified: true,
    workingHours: '08:00 – 23:00',
  },
  {
    id: 'sea-breeze',
    name: 'Sea Breeze Courts',
    description: 'Seaside outdoor courts with evening floodlights and sea view.',
    address: 'Nardaran Highway 12, Baku',
    city: 'Baku',
    distanceKm: 14.5,
    photos: [],
    sports: ['tennis', 'padel'],
    amenities: ['parking', 'showers'],
    courts: courtsByVenue['sea-breeze'],
    rating: 4.6,
    reviewCount: 87,
    priceFrom: 30,
    currency: 'USD',
    verified: true,
    workingHours: '09:00 – 22:00',
  },
  {
    id: 'elite-arena',
    name: 'Elite Arena Baku',
    description: 'Multi-sport arena hosting leagues, tournaments and open play nights.',
    address: 'Heydar Aliyev Ave. 103, Baku',
    city: 'Baku',
    distanceKm: 3.8,
    photos: [],
    sports: ['football', 'volleyball', 'basketball'],
    amenities: ['wifi', 'cafe', 'parking', 'lighting'],
    courts: courtsByVenue['elite-arena'],
    rating: 4.9,
    reviewCount: 203,
    priceFrom: 40,
    currency: 'USD',
    verified: true,
    workingHours: '07:00 – 00:00',
  },
  {
    id: 'urban-arena',
    name: 'Urban Arena',
    description: 'Downtown futsal pitches, quick booking, night games till late.',
    address: 'Nizami St. 55, Baku',
    city: 'Baku',
    distanceKm: 0.8,
    photos: [],
    sports: ['football'],
    amenities: ['lighting', 'showers'],
    courts: courtsByVenue['urban-arena'],
    rating: 4.5,
    reviewCount: 58,
    priceFrom: 20,
    currency: 'USD',
    workingHours: '10:00 – 02:00',
  },
];

const savedVenueIds = new Set<string>(['olympic-star']);

function slotsFor(venueId: string, date: string, courtId?: string): AvailabilitySlot[] {
  const courts = courtsByVenue[venueId] ?? [];
  const targets = courtId ? courts.filter((c) => c.id === courtId) : courts.slice(0, 1);
  const hours = [8, 9.5, 11, 13, 14.5, 16, 18, 19.5, 21];
  return targets.flatMap((court) =>
    hours.map((h, i) => {
      const start = new Date(`${date}T00:00:00`);
      start.setMinutes(h * 60);
      const end = new Date(start.getTime() + 90 * 60 * 1000);
      return {
        id: `${date}-${court.id}-s${i}`,
        courtId: court.id,
        courtName: court.name,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        price: court.pricePerHour,
        status: i % 4 === 2 ? 'booked' : 'available',
      } as AvailabilitySlot;
    }),
  );
}

let bookingSeq = 100;
const bookings: Booking[] = [
  {
    id: 'b1',
    code: 'QP-88214',
    venue: { id: 'urban-arena', name: 'Urban Arena', address: 'Nizami St. 55, Baku', photos: [] },
    courtId: 'c8',
    courtName: 'Pitch 4',
    sport: 'football',
    startTime: '2026-07-08T19:00:00Z',
    endTime: '2026-07-08T20:30:00Z',
    durationMinutes: 90,
    players: 10,
    status: 'confirmed',
    price: 60,
    deposit: 20,
    remaining: 40,
    currency: 'USD',
    cancellationPolicy: 'Free cancellation up to 24h before start.',
  },
  {
    id: 'b2',
    code: 'QP-87990',
    venue: {
      id: 'olympic-star',
      name: 'Olympic Star Baku',
      address: '28 May St. 4, Baku',
      photos: [],
    },
    courtId: 'c2',
    courtName: 'Court A',
    sport: 'basketball',
    startTime: '2026-06-28T17:00:00Z',
    endTime: '2026-06-28T18:00:00Z',
    durationMinutes: 60,
    players: 8,
    status: 'completed',
    price: 40,
    deposit: 40,
    remaining: 0,
    currency: 'USD',
  },
  {
    id: 'b3',
    code: 'QP-87501',
    venue: {
      id: 'sea-breeze',
      name: 'Sea Breeze Courts',
      address: 'Nardaran Highway 12, Baku',
      photos: [],
    },
    courtId: 'c4',
    courtName: 'Court 1',
    sport: 'tennis',
    startTime: '2026-06-15T10:00:00Z',
    endTime: '2026-06-15T11:00:00Z',
    durationMinutes: 60,
    players: 2,
    status: 'cancelled',
    price: 30,
    deposit: 10,
    remaining: 0,
    currency: 'USD',
    cancellationReason: 'Weather',
    refundStatus: 'processed',
    refundAmount: 10,
  },
];

const paymentMethods: PaymentMethod[] = [
  { id: 'pm1', brand: 'visa', last4: '4242', expiryMonth: 8, expiryYear: 2028, isDefault: true },
];

const playerRequests: PlayerRequest[] = [
  {
    id: 'pr1',
    bookingId: 'b1',
    organizer: { id: 'u2', name: 'FC Thunder' },
    sport: 'football',
    venueName: 'Urban Arena',
    venueAddress: 'Nizami St. 55, Baku',
    startTime: '2026-07-08T19:00:00Z',
    playersNeeded: 3,
    playersJoined: 1,
    skillLevel: 'intermediate',
    position: 'Goalkeeper',
    pricePerPerson: 6,
    currency: 'USD',
    description: 'Friendly but competitive 5v5. Need a keeper and two outfielders.',
    allowChat: true,
    status: 'open',
    participants: [{ id: 'u3', name: 'Kamran H.' }],
  },
  {
    id: 'pr2',
    bookingId: 'b9',
    organizer: { id: 'u4', name: 'Downtown Hoops' },
    sport: 'basketball',
    venueName: 'Olympic Star Baku',
    venueAddress: '28 May St. 4, Baku',
    startTime: '2026-07-09T20:00:00Z',
    playersNeeded: 2,
    playersJoined: 0,
    skillLevel: 'advanced',
    pricePerPerson: 5,
    currency: 'USD',
    description: '3v3 runs, winners stay. Bring both jerseys.',
    allowChat: true,
    status: 'open',
  },
];

const teamRequests: TeamRequest[] = [
  {
    id: 'tr1',
    organizer: { id: 'u2', name: 'FC Thunder' },
    title: 'Looking for a 3x3 rival team',
    sport: 'football',
    teamSize: '3x3',
    time: '19:00',
    location: 'Urban Arena, Baku',
    availability: ['18–21', '21–00'],
    description: 'We play fast, friendly matches. Loser buys water.',
    contact: '+994 50 000 00 00',
    allowChat: true,
    status: 'open',
  },
];

const tournaments: Tournament[] = [
  {
    id: 't1',
    title: 'Golden Goal Cup',
    sport: 'football',
    format: '5-a-side',
    venueName: 'Elite Arena Baku',
    venueAddress: 'Heydar Aliyev Ave. 103, Baku',
    startTime: '2026-07-24T16:00:00Z',
    entryFee: 20,
    currency: 'USD',
    prizePool: '$500 + trophies',
    capacity: 16,
    joinedCount: 12,
    status: 'open',
    organizerName: 'Qupi Events',
    description: 'Knockout format, group stage of 4. Rulebook applies.',
    requirements: ['Team of 5-7 players', 'Shin guards required'],
  },
  {
    id: 't2',
    title: 'Ace Singles Open',
    sport: 'tennis',
    format: 'Singles',
    venueName: 'Sea Breeze Courts',
    startTime: '2026-08-02T09:00:00Z',
    entryFee: 15,
    currency: 'USD',
    prizePool: '$300',
    capacity: 32,
    joinedCount: 32,
    status: 'full',
    organizerName: 'Sea Breeze Club',
  },
];

const posts: Post[] = [
  {
    id: 'p1',
    authorName: 'Olympic Star Baku',
    venueId: 'olympic-star',
    title: 'New padel courts opening',
    text: 'Two brand new panoramic padel courts open this weekend — first 20 bookings get 30% off!',
    likeCount: 48,
    commentCount: 6,
    createdAt: '2026-07-03T10:00:00Z',
  },
  {
    id: 'p2',
    authorName: 'Qupi Events',
    title: 'Golden Goal Cup registration open',
    text: 'Registration for the Golden Goal Cup is live. 16 team slots — last year sold out in 3 days.',
    likeCount: 91,
    commentCount: 14,
    createdAt: '2026-07-01T14:00:00Z',
  },
];

const notifications: AppNotification[] = [
  {
    id: 'n1',
    type: 'booking',
    title: 'Booking confirmed',
    body: 'Urban Arena • Pitch 4 — Jul 8, 19:00',
    read: false,
    createdAt: '2026-07-06T09:00:00Z',
  },
  {
    id: 'n2',
    type: 'player_request',
    title: 'Kamran H. joined your game',
    body: '2 spots left for Friday 5v5.',
    read: true,
    createdAt: '2026-07-05T18:20:00Z',
  },
];

let notificationPrefs: NotificationPreference[] = [
  { category: 'booking', push: true, email: true, sms: false },
  { category: 'payment', push: true, email: true, sms: false },
  { category: 'player_request', push: true, email: false, sms: false },
  { category: 'tournament', push: true, email: false, sms: false },
  { category: 'community', push: false, email: false, sms: false },
  { category: 'promotion', push: false, email: false, sms: false },
];

let privacy: PrivacySettings = {
  profileVisible: true,
  allowMessages: true,
  showActivity: true,
  showPresence: true,
};

const conversations: Conversation[] = [
  {
    id: 'cv1',
    title: 'FC Thunder',
    participants: [{ id: 'u2', name: 'FC Thunder' }],
    lastMessage: {
      id: 'm1',
      senderId: 'u2',
      senderName: 'FC Thunder',
      body: 'Hey! Are you in for Friday 19:00?',
      createdAt: '2026-07-15T10:00:00Z',
    },
    unreadCount: 1,
    updatedAt: '2026-07-15T10:00:00Z',
  },
  {
    id: 'cv2',
    title: 'Downtown Hoops',
    participants: [{ id: 'u4', name: 'Downtown Hoops' }],
    lastMessage: {
      id: 'm2',
      senderId: 'u4',
      senderName: 'Downtown Hoops',
      body: 'Court is booked, see you at 20:00 💪',
      createdAt: '2026-07-15T08:30:00Z',
    },
    unreadCount: 2,
    updatedAt: '2026-07-15T08:30:00Z',
  },
  {
    id: 'cv3',
    title: 'Kamran H.',
    participants: [{ id: 'u3', name: 'Kamran H.' }],
    lastMessage: {
      id: 'm3',
      senderId: 'u1',
      senderName: 'You',
      body: 'Sure, bring an extra ball just in case.',
      createdAt: '2026-07-14T21:15:00Z',
      mine: true,
    },
    unreadCount: 0,
    updatedAt: '2026-07-14T21:15:00Z',
  },
  {
    id: 'cv4',
    title: 'Urban Arena',
    participants: [{ id: 'v1', name: 'Urban Arena' }],
    lastMessage: {
      id: 'm4',
      senderId: 'v1',
      senderName: 'Urban Arena',
      body: 'Your booking for Saturday is confirmed ✅',
      createdAt: '2026-07-13T12:00:00Z',
    },
    unreadCount: 0,
    updatedAt: '2026-07-13T12:00:00Z',
  },
  {
    id: 'cv5',
    title: 'Padel Crew',
    participants: [{ id: 'u7', name: 'Padel Crew' }],
    lastMessage: {
      id: 'm5',
      senderId: 'u7',
      senderName: 'Padel Crew',
      body: 'We need one more for doubles tomorrow morning.',
      createdAt: '2026-07-12T18:45:00Z',
    },
    unreadCount: 0,
    updatedAt: '2026-07-12T18:45:00Z',
  },
];

const messagesByConversation: Record<string, Message[]> = {
  cv1: [
    {
      id: 'm1',
      conversationId: 'cv1',
      senderId: 'u2',
      senderName: 'FC Thunder',
      body: 'Hey! Are you in for Friday 19:00?',
      createdAt: '2026-07-06T10:00:00Z',
      mine: false,
    },
  ],
};

const tickets: SupportTicket[] = [];

const MODULE_STATUS: PaymentsModuleStatus = {
  module: 'payments',
  ready: true,
  plannedEndpoints: [],
};

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

type MockRequest = {
  method: string;
  path: string;
  params: Record<string, string>;
  body: any;
};

function list<T>(items: T[], params: Record<string, string>): Paginated<T> {
  const limit = params.limit ? Number(params.limit) : items.length;
  return { items: items.slice(0, limit), count: items.length, page: { limit, nextCursor: null } };
}

function notFound(path: string): never {
  const err: any = new Error(`Mock endpoint not implemented: ${path}`);
  err.status = 404;
  throw err;
}

function authResponse() {
  return {
    user,
    tokens: {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      expiresIn: 900,
      tokenType: 'Bearer',
    },
  };
}

function withSaved(v: Venue): Venue {
  return { ...v, isFavorite: savedVenueIds.has(v.id) };
}

function handle({ method, path, params, body }: MockRequest): unknown {
  const route = `${method} ${path}`;
  let m: RegExpMatchArray | null;

  // --- auth ---
  if (route === 'POST /auth/login') return authResponse();
  if (route === 'POST /auth/register') {
    user.fullName = body?.fullName ?? user.fullName;
    user.phone = body?.phone ?? user.phone;
    user.email = body?.email ?? user.email;
    user.phoneVerified = false;
    return authResponse();
  }
  if (route === 'POST /auth/tokens/refresh') {
    return { tokens: { accessToken: 'mock-access-token-2', refreshToken: 'mock-refresh-token' } };
  }
  if (route === 'POST /auth/logout') return undefined;
  if (route === 'POST /auth/sessions/revoke') return { revoked: 1 };
  if (route === 'POST /auth/phone-verifications') return undefined;
  if (route === 'POST /auth/phone-verifications/confirm') {
    user.phoneVerified = true;
    return undefined;
  }
  if (route === 'POST /auth/password-reset-requests') return undefined;
  if (route === 'POST /auth/password-resets/confirm') return undefined;

  // --- health ---
  if (route === 'GET /health') return { status: 'ok' };
  if (route === 'GET /health/ready') return { status: 'ok', dependencies: { db: 'ok' } };

  // --- users/me ---
  if (route === 'GET /users/me') return user;
  if (route === 'PATCH /users/me/profile') {
    if (body?.fullName !== undefined) user.fullName = body.fullName;
    for (const k of ['username', 'city', 'bio', 'birthday'] as const) {
      if (body?.[k] !== undefined) user[k] = body[k];
    }
    if (body?.avatarMediaId !== undefined) {
      user.avatarUrl = `https://picsum.photos/seed/${body.avatarMediaId}/200/200`;
    }
    return user;
  }
  if (route === 'PATCH /users/me/preferences/sports') {
    user.favoriteSports = body?.sports ?? user.favoriteSports;
    return user;
  }
  if (route === 'PATCH /users/me/skill-level') {
    user.skillLevel = body?.skillLevel ?? user.skillLevel;
    return user;
  }
  if (route === 'PATCH /users/me/privacy') {
    privacy = { ...privacy, ...body };
    return privacy;
  }
  if (route === 'GET /users/me/notification-preferences') return { items: notificationPrefs };
  if (route === 'PATCH /users/me/notification-preferences') {
    if (Array.isArray(body?.preferences)) notificationPrefs = body.preferences;
    return { items: notificationPrefs };
  }

  // saved venues
  if (route === 'GET /users/me/saved-venues') {
    return { items: venues.filter((v) => savedVenueIds.has(v.id)).map(withSaved) };
  }
  m = path.match(/^\/users\/me\/saved-venues\/([^/]+)$/);
  if (m && method === 'POST') {
    savedVenueIds.add(m[1]);
    return undefined;
  }
  if (m && method === 'DELETE') {
    savedVenueIds.delete(m[1]);
    return undefined;
  }

  // payment methods (GET/DELETE only — creation not exposed by backend)
  if (route === 'GET /users/me/payment-methods') return { items: paymentMethods };
  m = path.match(/^\/users\/me\/payment-methods\/([^/]+)$/);
  if (m && method === 'DELETE') {
    const idx = paymentMethods.findIndex((p) => p.id === m![1]);
    if (idx >= 0) paymentMethods.splice(idx, 1);
    return undefined;
  }

  // --- discovery ---
  if (route === 'GET /sports/categories') return { categories: SPORTS };
  if (route === 'GET /home') {
    // Mirrors the live wire shape: sport keys + slim player teasers.
    return {
      greeting: `Hi, ${String(user.fullName).split(' ')[0]}`,
      sports: SPORTS.map((s) => s.key.toUpperCase()),
      nearbyVenues: venues.map(withSaved),
      lookingForPlayers: playerRequests.map((r) => ({
        id: r.id,
        sport: r.sport,
        description: r.description,
        venueName: r.venueName,
        startsAt: r.startTime,
        spotsLeft: Math.max(r.playersNeeded - r.playersJoined, 0),
      })),
    } satisfies HomePayload;
  }
  if (route === 'GET /venues') {
    let items = venues.map(withSaved);
    if (params.sport) {
      const sport = params.sport.toLowerCase();
      items = items.filter((v) => v.sports.some((s) => s.toLowerCase() === sport));
    }
    if (params.q) {
      const q = params.q.toLowerCase();
      items = items.filter((v) => v.name.toLowerCase().includes(q));
    }
    if (params.distanceKm) items = items.filter((v) => (v.distanceKm ?? 0) <= Number(params.distanceKm));
    if (params.minPrice) items = items.filter((v) => v.priceFrom >= Number(params.minPrice));
    if (params.maxPrice) items = items.filter((v) => v.priceFrom <= Number(params.maxPrice));
    if (params.amenities) {
      const wanted = params.amenities.split(',');
      items = items.filter((v) => wanted.every((a) => v.amenities.includes(a)));
    }
    return list(items, params);
  }
  m = path.match(/^\/venues\/([^/]+)$/);
  if (m && method === 'GET') {
    const venue = venues.find((v) => v.id === m![1]);
    return venue ? withSaved(venue) : notFound(path);
  }
  m = path.match(/^\/venues\/([^/]+)\/availability$/);
  if (m && method === 'GET') {
    return {
      slots: slotsFor(m[1], params.date ?? new Date().toISOString().slice(0, 10), params.courtId),
    };
  }

  // --- bookings ---
  if (route === 'POST /bookings/quote') {
    const court = Object.values(courtsByVenue)
      .flat()
      .find((c) => c.id === body?.courtId);
    const base = ((court?.pricePerHour ?? 30) * (body?.durationMinutes ?? 60)) / 60;
    return {
      price: base,
      deposit: Math.round(base / 3),
      serviceFee: 2,
      total: base + 2,
      remaining: base + 2 - Math.round(base / 3),
      currency: 'USD',
      available: true,
    } satisfies BookingQuote;
  }
  if (route === 'GET /bookings') {
    let items = bookings;
    if (params.status)
      items = items.filter((b) => b.status.toLowerCase() === String(params.status).toLowerCase());
    return list(items, params);
  }
  if (route === 'POST /bookings') {
    const venue = venues.find((v) => v.id === body?.venueId) ?? venues[0];
    const court = (courtsByVenue[venue.id] ?? []).find((c) => c.id === body?.courtId);
    const starts = body?.startsAt ?? new Date().toISOString();
    const duration = body?.durationMinutes ?? 90;
    const price = ((court?.pricePerHour ?? 30) * duration) / 60;
    const booking: Booking = {
      id: `b${++bookingSeq}`,
      code: `QP-${88000 + bookingSeq}`,
      venue: { id: venue.id, name: venue.name, address: venue.address, photos: venue.photos },
      courtId: court?.id,
      courtName: court?.name,
      sport: court?.sport ?? venue.sports[0],
      startTime: starts,
      endTime: new Date(new Date(starts).getTime() + duration * 60_000).toISOString(),
      durationMinutes: duration,
      players: body?.players ?? 10,
      status: 'confirmed',
      price,
      deposit: Math.round(price / 3),
      remaining: price - Math.round(price / 3),
      currency: 'USD',
      cancellationPolicy: 'Free cancellation up to 24h before start.',
    };
    bookings.unshift(booking);
    notifications.unshift({
      id: `n${Date.now()}`,
      type: 'booking',
      title: 'Booking confirmed',
      body: `${venue.name} • ${court?.name ?? ''}`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    return booking;
  }
  m = path.match(/^\/bookings\/([^/]+)$/);
  if (m && method === 'GET') return bookings.find((b) => b.id === m![1]) ?? notFound(path);
  m = path.match(/^\/bookings\/([^/]+)\/cancellations$/);
  if (m && method === 'POST') {
    const booking = bookings.find((b) => b.id === m![1]) ?? notFound(path);
    booking.status = 'cancelled';
    booking.cancellationReason = body?.reason;
    booking.refundStatus = 'pending';
    booking.refundAmount = booking.deposit;
    return booking;
  }
  m = path.match(/^\/bookings\/([^/]+)\/reschedule-requests$/);
  if (m && method === 'POST') return { status: 'PENDING_REVIEW' };
  m = path.match(/^\/bookings\/([^/]+)\/reviews$/);
  if (m && method === 'POST') {
    return { id: `rv${Date.now()}`, rating: body?.rating, comment: body?.comment };
  }

  // --- payments ---
  if (route === 'GET /payments/module-status') return MODULE_STATUS;

  // --- community ---
  if (route === 'GET /community/feed') {
    return {
      posts,
      lookingForPlayers: playerRequests,
      page: { limit: Number(params.limit ?? 20), nextCursor: null },
    } satisfies FeedPayload;
  }
  m = path.match(/^\/community\/posts\/([^/]+)$/);
  if (m && method === 'GET') return posts.find((p) => p.id === m![1]) ?? notFound(path);

  // --- player requests ---
  if (route === 'GET /player-requests') {
    let items = playerRequests;
    if (params.sport) items = items.filter((r) => r.sport === params.sport);
    if (params.skillLevel) {
      items = items.filter((r) => r.skillLevel === params.skillLevel.toLowerCase());
    }
    return list(items, params);
  }
  if (route === 'POST /player-requests') {
    const booking = bookings.find((b) => b.id === body?.bookingId);
    const request: PlayerRequest = {
      id: `pr${Date.now()}`,
      bookingId: body?.bookingId ?? 'b1',
      organizer: { id: user.id, name: user.fullName },
      sport: booking?.sport ?? 'football',
      venueName: booking?.venue.name ?? 'Urban Arena',
      venueAddress: booking?.venue.address,
      startTime: booking?.startTime ?? new Date().toISOString(),
      playersNeeded: body?.playersNeeded ?? 1,
      playersJoined: 0,
      skillLevel: body?.skillLevel ? String(body.skillLevel).toLowerCase() as any : undefined,
      position: body?.position,
      pricePerPerson: body?.pricePerPerson,
      description: body?.description,
      allowChat: body?.allowChat ?? true,
      status: 'open',
    };
    playerRequests.unshift(request);
    return request;
  }
  m = path.match(/^\/player-requests\/([^/]+)$/);
  if (m && method === 'GET') return playerRequests.find((r) => r.id === m![1]) ?? notFound(path);
  m = path.match(/^\/player-requests\/([^/]+)\/join$/);
  if (m && method === 'POST') {
    const request = playerRequests.find((r) => r.id === m![1]) ?? notFound(path);
    request.playersJoined += 1;
    request.hasJoined = true;
    if (request.playersJoined >= request.playersNeeded) request.status = 'full';
    return request;
  }

  // --- team requests ---
  if (route === 'GET /team-requests') {
    let items = teamRequests;
    if (params.sport) items = items.filter((r) => r.sport === params.sport);
    return list(items, params);
  }
  if (route === 'POST /team-requests') {
    const request: TeamRequest = {
      id: `tr${Date.now()}`,
      organizer: { id: user.id, name: user.fullName },
      title: body?.title ?? '',
      sport: body?.sport ?? 'football',
      teamSize: body?.teamSize ?? '1x1',
      time: body?.time ?? '19:00',
      location: body?.location ?? '',
      photoUri: body?.photoUri,
      availability: body?.availability ?? [],
      description: body?.description,
      contact: body?.contact,
      allowChat: body?.allowChat ?? true,
      status: 'open',
    };
    teamRequests.unshift(request);
    return request;
  }
  m = path.match(/^\/team-requests\/([^/]+)$/);
  if (m && method === 'GET') return teamRequests.find((r) => r.id === m![1]) ?? notFound(path);

  // --- tournaments ---
  if (route === 'GET /tournaments') {
    let items = tournaments;
    if (params.status) items = items.filter((t) => t.status === params.status);
    if (params.sport) items = items.filter((t) => t.sport === params.sport);
    return list(items, params);
  }
  m = path.match(/^\/tournaments\/([^/]+)$/);
  if (m && method === 'GET') return tournaments.find((t) => t.id === m![1]) ?? notFound(path);
  m = path.match(/^\/tournaments\/([^/]+)\/registrations$/);
  if (m && method === 'POST') {
    const tournament = tournaments.find((t) => t.id === m![1]) ?? notFound(path);
    tournament.joinedCount += 1;
    tournament.hasJoined = true;
    if (tournament.joinedCount >= tournament.capacity) tournament.status = 'full';
    return { registrationId: `reg${Date.now()}`, status: 'CONFIRMED' };
  }

  // --- notifications ---
  if (route === 'GET /notifications') {
    let items = notifications;
    if (params.unread === 'true') items = items.filter((n) => !n.read);
    if (params.includeArchived !== 'true') items = items.filter((n) => !n.archived);
    return {
      ...list(items, params),
      unreadCount: notifications.filter((n) => !n.read).length,
    };
  }
  m = path.match(/^\/notifications\/([^/]+)$/);
  if (m && method === 'PATCH') {
    const n = notifications.find((x) => x.id === m![1]) ?? notFound(path);
    const action = body?.action;
    if (action === 'READ') n.read = true;
    if (action === 'UNREAD') n.read = false;
    if (action === 'ARCHIVE') n.archived = true;
    if (action === 'UNARCHIVE') n.archived = false;
    return n;
  }
  if (m && method === 'DELETE') {
    const idx = notifications.findIndex((x) => x.id === m![1]);
    if (idx >= 0) notifications.splice(idx, 1);
    return undefined;
  }

  // --- conversations ---
  if (route === 'GET /conversations') return { items: conversations };
  m = path.match(/^\/conversations\/([^/]+)\/messages$/);
  if (m && method === 'GET') return { items: messagesByConversation[m[1]] ?? [] };
  if (m && method === 'POST') {
    const msg: Message = {
      id: `m${Date.now()}`,
      conversationId: m[1],
      senderId: user.id,
      senderName: user.fullName,
      body: body?.body ?? '',
      createdAt: new Date().toISOString(),
      mine: true,
    };
    (messagesByConversation[m[1]] ??= []).push(msg);
    const conv = conversations.find((c) => c.id === m![1]);
    if (conv) {
      conv.lastMessage = msg;
      conv.updatedAt = msg.createdAt;
    }
    return msg;
  }

  // --- support ---
  if (route === 'GET /support/tickets') return { items: tickets };
  if (route === 'POST /support/tickets') {
    const ticket: SupportTicket = {
      id: `tk${Date.now()}`,
      category: body?.category ?? 'other',
      subject: body?.subject ?? '',
      description: body?.description,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    tickets.unshift(ticket);
    return ticket;
  }
  m = path.match(/^\/support\/tickets\/([^/]+)$/);
  if (m && method === 'DELETE') {
    const idx = tickets.findIndex((t) => t.id === m![1]);
    if (idx >= 0) tickets.splice(idx, 1);
    return undefined;
  }

  // --- media ---
  if (route === 'POST /media/upload-intents') {
    return {
      mediaId: `md${Date.now()}`,
      uploadUrl: 'https://mock-upload.local/put',
      headers: {},
    };
  }
  m = path.match(/^\/media\/([^/]+)\/complete$/);
  if (m && method === 'POST') return { mediaId: m[1], status: 'READY' };
  m = path.match(/^\/media\/([^/]+)$/);
  if (m && method === 'GET') {
    return {
      mediaId: m[1],
      status: 'READY',
      url: `https://picsum.photos/seed/${m[1]}/800/600`,
    };
  }

  return notFound(path);
}

export async function mockFetch<T>(
  method: string,
  path: string,
  params: Record<string, string>,
  body: unknown,
): Promise<T> {
  await delay();
  return handle({ method, path, params, body }) as T;
}
