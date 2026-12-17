import type { HomePayload, HomePlayerTeaser, User, Venue } from './types';

/** Map the backend user shape (fullName, nested arrays…) onto the app's User. */
export function mapUser(u: any): User {
  const favoriteSports = Array.isArray(u?.favoriteSports)
    ? u.favoriteSports
        .map((s: any) => (typeof s === 'string' ? s : s?.key ?? s?.sport ?? s?.name))
        .filter(Boolean)
    : [];
  // The backend stores ONE skillLevel enum (BEGINNER…PRO), not a per-sport map.
  // Fan it out over the favorite sports so screens keyed on `skills` still work.
  const hasSkillsMap =
    u?.skills && typeof u.skills === 'object' && !Array.isArray(u.skills) && Object.keys(u.skills).length > 0;
  const level = u?.skillLevel ? String(u.skillLevel).toLowerCase() : undefined;
  const skills = hasSkillsMap
    ? u.skills
    : level
      ? Object.fromEntries(
          (favoriteSports.length ? favoriteSports : ['general']).map((s: string) => [s, level]),
        )
      : {};
  return {
    id: u?.id,
    name: u?.fullName ?? u?.name ?? '',
    username: u?.username ?? undefined,
    email: u?.email ?? undefined,
    phone: u?.phone ?? '',
    city: u?.city ?? undefined,
    birthday: u?.birthday ?? undefined,
    bio: u?.bio ?? undefined,
    avatarUrl: u?.avatarUrl ?? u?.avatar ?? undefined,
    phoneVerified: !!u?.phoneVerified,
    favoriteSports,
    skills,
  };
}

/** Unwrap `{ user: {...} }` if present, then map. Server /me & auth both send a user object. */
export function mapUserResponse(res: any): User {
  return mapUser(res?.user ?? res);
}

/** /home venues arrive as `fromPrice` + `distance: {value, unit}` — fold onto the app Venue. */
function mapHomeVenue(v: any): Venue {
  return {
    ...v,
    priceFrom: v?.priceFrom ?? v?.fromPrice ?? 0,
    distanceKm: v?.distanceKm ?? v?.distance?.value,
    photos: v?.photos ?? [],
    sports: v?.sports ?? [],
    amenities: v?.amenities ?? [],
    rating: v?.rating ?? 0,
    reviewCount: v?.reviewCount ?? 0,
    currency: v?.currency ?? 'USD',
  };
}

function mapHomePlayerTeaser(r: any): HomePlayerTeaser {
  return {
    id: r?.id,
    sport: r?.sport ?? '',
    description: r?.description ?? undefined,
    venueName: r?.venueName ?? '',
    startsAt: r?.startsAt ?? r?.startTime ?? '',
    spotsLeft: r?.spotsLeft ?? Math.max((r?.playersNeeded ?? 0) - (r?.playersJoined ?? 0), 0),
  };
}

/** Map the GET /home response onto `HomePayload`; tolerates both live and legacy field names. */
export function mapHomePayload(raw: any): HomePayload {
  return {
    greeting: raw?.greeting ?? '',
    sports: Array.isArray(raw?.sports)
      ? raw.sports.map((s: any) => (typeof s === 'string' ? s : s?.key)).filter(Boolean)
      : [],
    nearbyVenues: Array.isArray(raw?.nearbyVenues) ? raw.nearbyVenues.map(mapHomeVenue) : [],
    lookingForPlayers: Array.isArray(raw?.lookingForPlayers)
      ? raw.lookingForPlayers.map(mapHomePlayerTeaser)
      : [],
  };
}
