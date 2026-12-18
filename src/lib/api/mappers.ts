import type { HomePayload, HomePlayerTeaser, Review, SkillLevelKey, User, Venue } from './types';

/**
 * The server speaks UPPERCASE enum keys ("FOOTBALL", "PARKING"); the app keys
 * its catalogs/icons in lowercase. Normalize on the way in, `toServerKey` on the way out.
 */
export const toAppKey = (key: unknown): string => String(key ?? '').toLowerCase();
export const toServerKey = (key: string): string => key.toUpperCase();

/** Map the backend user shape (fullName, nested arrays…) onto the app's User. */
export function mapUser(u: any): User {
  const favoriteSports = Array.isArray(u?.favoriteSports)
    ? u.favoriteSports
        .map((s: any) => (typeof s === 'string' ? s : s?.key ?? s?.sport ?? s?.name))
        .filter(Boolean)
        .map(toAppKey)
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
    // Server returns an ISO datetime but only accepts YYYY-MM-DD on write.
    birthday: typeof u?.birthday === 'string' ? u.birthday.slice(0, 10) : undefined,
    bio: u?.bio ?? undefined,
    avatarUrl: u?.avatarUrl ?? u?.avatar?.url ?? (typeof u?.avatar === 'string' ? u.avatar : undefined),
    phoneVerified: !!u?.phoneVerified,
    roles: Array.isArray(u?.roles) ? u.roles : undefined,
    favoriteSports,
    skillLevel: (level as SkillLevelKey | undefined) ?? null,
    skills,
  };
}

/** Unwrap `{ user: {...} }` if present, then map. Server /me & auth both send a user object. */
export function mapUserResponse(res: any): User {
  return mapUser(res?.user ?? res);
}

function mapReview(r: any, index: number): Review {
  return {
    id: r?.id ?? String(index),
    authorName: r?.authorName ?? r?.author?.name ?? r?.user?.name ?? r?.user?.fullName ?? 'Player',
    authorAvatarUrl: r?.authorAvatarUrl ?? r?.author?.avatarUrl ?? undefined,
    rating: Number(r?.rating ?? 0),
    text: r?.comment ?? r?.text ?? r?.body ?? undefined,
    tags: Array.isArray(r?.tags) ? r.tags : undefined,
    createdAt: r?.createdAt ?? '',
  };
}

/**
 * One mapper for every venue shape the backend sends:
 *  - list / home / saved: `fromPrice`, `amenities`, `distance: { value, unit } | null`
 *  - detail: `startingPrice`, `facilities`, `location: { lat, lng }`,
 *    `workingHours: { default }`, embedded `courts` + `reviews`
 */
export function mapVenue(v: any): Venue {
  const hours = v?.workingHours;
  return {
    id: v?.id,
    name: v?.name ?? '',
    description: v?.description ?? undefined,
    address: v?.address ?? '',
    city: v?.city ?? undefined,
    latitude: v?.location?.lat ?? v?.latitude ?? undefined,
    longitude: v?.location?.lng ?? v?.longitude ?? undefined,
    distanceKm:
      typeof v?.distanceKm === 'number'
        ? v.distanceKm
        : typeof v?.distance?.value === 'number'
          ? Math.round(v.distance.value * 10) / 10
          : undefined,
    photos: Array.isArray(v?.photos) ? v.photos.filter((p: unknown) => typeof p === 'string') : [],
    sports: Array.isArray(v?.sports) ? v.sports.map(toAppKey) : [],
    amenities: (Array.isArray(v?.amenities) ? v.amenities : Array.isArray(v?.facilities) ? v.facilities : []).map(
      toAppKey,
    ),
    courts: Array.isArray(v?.courts)
      ? v.courts.map((c: any) => ({
          id: c.id,
          name: c.name ?? '',
          sport: toAppKey(c.sport),
          capacity: c.capacity ?? undefined,
          pricePerHour: Number(c.pricePerHour ?? 0),
        }))
      : undefined,
    rating: Number(v?.rating ?? 0),
    reviewCount: Number(v?.reviewCount ?? 0),
    priceFrom: Number(v?.priceFrom ?? v?.fromPrice ?? v?.startingPrice ?? 0),
    currency: v?.currency ?? 'USD',
    isFavorite: v?.isFavorite ?? v?.saved ?? v?.isSaved ?? undefined,
    verified: v?.verified ?? undefined,
    workingHours: typeof hours === 'string' ? hours : hours?.default ?? undefined,
    reviews: Array.isArray(v?.reviews) ? v.reviews.map(mapReview) : undefined,
  };
}

function mapHomePlayerTeaser(r: any): HomePlayerTeaser {
  return {
    id: r?.id,
    sport: toAppKey(r?.sport),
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
      ? raw.sports.map((s: any) => (typeof s === 'string' ? s : s?.key)).filter(Boolean).map(toAppKey)
      : [],
    nearbyVenues: Array.isArray(raw?.nearbyVenues) ? raw.nearbyVenues.map(mapVenue) : [],
    lookingForPlayers: Array.isArray(raw?.lookingForPlayers)
      ? raw.lookingForPlayers.map(mapHomePlayerTeaser)
      : [],
  };
}
