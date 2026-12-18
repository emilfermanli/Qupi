/**
 * Server entity types for the Qupi API.
 * Reconciled against the live Swagger (`/docs`) + captured live responses.
 * Every response arrives as `{ data, meta }` — the client unwraps to `data`.
 * Lists use cursor pagination: `{ items, count?, page: { limit, nextCursor } }`.
 */

export type SkillLevelKey = 'beginner' | 'intermediate' | 'advanced' | 'pro';
/** Server-side enum (uppercase). */
export type ServerSkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'PRO';

export interface User {
  id: string;
  name: string; // server: fullName
  username?: string;
  email?: string;
  phone: string;
  city?: string;
  birthday?: string; // ISO date
  bio?: string;
  avatarUrl?: string;
  phoneVerified: boolean;
  roles?: string[]; // PLAYER | VENUE_OWNER | ADMIN
  favoriteSports: string[]; // sport keys
  /** Single global level on the server (`skillLevel`), lowercase in the app. */
  skillLevel?: SkillLevelKey | null;
  /** @deprecated legacy per-sport map kept until SkillsScreen rework (Faza F). */
  skills: Partial<Record<string, SkillLevelKey>>;
}

export interface UserStats {
  bookings: number;
  games: number;
  tournaments: number;
  reviews: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

/** GET /sports/categories sends `{ sport, venuesAvailable }` — normalized in `useSports`. */
export interface Sport {
  key: string;
  label: string;
  venuesAvailable?: number;
}

export interface Court {
  id: string;
  name: string;
  sport: string;
  capacity?: number;
  pricePerHour: number;
}

export interface Venue {
  id: string;
  name: string;
  description?: string;
  address: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  photos: string[];
  sports: string[];
  amenities: string[];
  courts?: Court[];
  rating: number;
  reviewCount: number;
  priceFrom: number;
  currency: string;
  isFavorite?: boolean;
  verified?: boolean;
  /** e.g. "08:00-23:00" (server sends `{ default }`, flattened by `mapVenue`). */
  workingHours?: string;
  /** Embedded in GET /venues/{id} — there is no separate reviews endpoint. */
  reviews?: Review[];
}

export interface AvailabilitySlot {
  id: string;
  courtId?: string;
  courtName?: string;
  startTime: string; // ISO datetime (server may send startsAt — mapped)
  endTime: string;
  price: number;
  status: 'available' | 'booked' | 'blocked';
}

export interface Review {
  id: string;
  authorName: string;
  authorAvatarUrl?: string;
  rating: number;
  text?: string;
  tags?: string[];
  createdAt: string;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'reschedule_requested';
/** Server-side enum (uppercase) — the `status` filter on GET /bookings. */
export type ServerBookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'RESCHEDULE_REQUESTED';

export interface Booking {
  id: string;
  code?: string; // confirmation code
  venue: Pick<Venue, 'id' | 'name' | 'address' | 'photos'>;
  courtId?: string;
  courtName?: string;
  sport: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  players: number;
  status: BookingStatus;
  price: number;
  deposit: number;
  remaining: number;
  currency: string;
  cancellationPolicy?: string;
  cancellationReason?: string;
  refundStatus?: 'pending' | 'processed' | 'none';
  refundAmount?: number;
  /** Server payment state: PAID | PENDING | REFUNDED … */
  paymentStatus?: string;
  /** Amount actually charged so far. */
  amountPaid?: number;
  /** Detail only — what the server allows right now: "CANCEL" | "RESCHEDULE" | "REVIEW"… */
  allowedActions?: string[];
  hasReview?: boolean;
  /** Free-cancellation window (hours before start) and the late refund share. */
  cancellationWindowHours?: number;
  lateCancellationRefundPercent?: number;
}

export interface BookingQuote {
  /** Court subtotal for the chosen duration. */
  price: number;
  /** Charged now (equals `total` when the venue takes no partial deposit). */
  deposit: number;
  serviceFee: number;
  total: number;
  /** Left to pay at the venue. */
  remaining: number;
  currency: string;
  /** False when the slot was taken between availability and quote. */
  available: boolean;
}

/** POST /bookings/{id}/cancellations → `{ cancelled, refund }` (not a booking). */
export interface CancelBookingResult {
  cancelled: boolean;
  refundAmount: number;
  refundPercent: number;
  currency: string;
}

// --- Booking request DTOs (Swagger /v1/bookings, verified 2026-07-16) ---

/** POST /bookings/quote (QuoteBookingDto) */
export interface QuoteBookingPayload {
  venueId: string;
  courtId: string;
  startsAt: string; // ISO datetime
  durationMinutes: number;
  /** Server default: 1. */
  players?: number;
}

/** POST /bookings (CreateBookingDto) */
export interface CreateBookingPayload extends QuoteBookingPayload {
  /** Saved payment method to charge. */
  paymentMethodId?: string;
  /** Max 500 chars. */
  notes?: string;
}

/** POST /bookings/{bookingId}/cancellations (CancelBookingDto) */
export interface CancelBookingPayload {
  /** Max 300 chars. */
  reason?: string;
}

/** POST /bookings/{bookingId}/reschedule-requests (RescheduleRequestDto) */
export interface RescheduleRequestPayload {
  requestedStartsAt: string; // ISO datetime
  durationMinutes: number;
  /** Max 300 chars. */
  note?: string;
}

/** POST /bookings/{bookingId}/reviews (CreateReviewDto) */
export interface CreateBookingReviewPayload {
  /** 1–5. */
  rating: number;
  /** e.g. ["CLEAN", "GOOD_VALUE"] */
  tags?: string[];
  /** Max 2000 chars. */
  comment?: string;
  /** Media ids/urls. */
  photos?: string[];
}

/** GET /bookings query filters (cursor-paginated). */
export interface BookingListFilters {
  status?: BookingStatus;
  /** Only bookings starting at/after this ISO datetime. */
  from?: string;
  limit?: number;
  cursor?: string;
}

export interface CancellationQuote {
  refundAmount: number;
  cancellationFee: number;
  currency: string;
  policy: string;
}

export interface PaymentMethod {
  id: string;
  brand: string; // visa, mastercard...
  last4: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
}

export interface PlayerRequest {
  id: string;
  bookingId: string;
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  sport: string;
  venueName: string;
  venueAddress?: string;
  startTime: string;
  playersNeeded: number;
  playersJoined: number;
  skillLevel?: SkillLevelKey;
  position?: string;
  pricePerPerson?: number;
  currency?: string;
  description?: string;
  allowChat: boolean;
  status: 'open' | 'full' | 'closed';
  participants?: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
  hasJoined?: boolean;
  /** From `viewer` on the detail response. */
  isOrganizer?: boolean;
  canJoin?: boolean;
}

export interface TeamRequest {
  id: string;
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  title: string;
  sport: string;
  /** Match format, e.g. "1x1", "2x2", "3x3". */
  teamSize: string;
  /** Preferred kick-off time, "HH:mm". */
  time: string;
  location: string;
  photoUri?: string;
  /** Time ranges the poster is free, e.g. ["18–21"]. */
  availability: string[];
  description?: string;
  contact?: string;
  allowChat: boolean;
  status: 'open' | 'matched' | 'closed';
}

export interface Tournament {
  id: string;
  title: string;
  sport: string;
  format?: string;
  venueName: string;
  venueAddress?: string;
  startTime: string;
  entryFee: number;
  currency: string;
  prizePool?: string;
  capacity: number;
  joinedCount: number;
  status: 'open' | 'full' | 'closed' | 'finished';
  organizerName?: string;
  description?: string;
  requirements?: string[];
  rulebookUrl?: string;
  hasJoined?: boolean;
  /** INDIVIDUAL | TEAM */
  entryType?: string;
  spotsLeft?: number;
}

export interface Post {
  id: string;
  /** Server category: GENERAL | VENUE_NEWS | … */
  type?: string;
  authorName: string;
  authorAvatarUrl?: string;
  venueId?: string;
  title?: string;
  text: string;
  imageUrl?: string;
  likeCount: number;
  commentCount: number;
  likedByMe?: boolean;
  createdAt: string;
  /** Embedded in GET /community/posts/{id}. */
  comments?: Comment[];
}

export interface Comment {
  id: string;
  authorName: string;
  authorAvatarUrl?: string;
  text: string;
  createdAt: string;
}

/** Cursor-paginated list (real backend shape). Some endpoints omit `page`. */
export interface Paginated<T> {
  items: T[];
  count?: number;
  page?: {
    limit: number;
    nextCursor: string | null;
  };
}

// ---------------------------------------------------------------------------
// Aggregates & new modules (verified against live responses, 2026-07-06)
// ---------------------------------------------------------------------------

/** Slim "looking for players" teaser on the home feed (full requests live on /player-requests). */
export interface HomePlayerTeaser {
  id: string;
  sport: string;
  description?: string;
  venueName: string;
  startsAt: string; // ISO datetime
  spotsLeft: number;
}

/** GET /home?lat&lng&city — wire shape is normalized by `mapHomePayload`. */
export interface HomePayload {
  greeting: string;
  /** Sport keys, e.g. "FOOTBALL". */
  sports: string[];
  nearbyVenues: Venue[];
  lookingForPlayers: HomePlayerTeaser[];
}

/** GET /community/feed → { posts, lookingForPlayers, page } */
export interface FeedPayload {
  posts: Post[];
  lookingForPlayers: PlayerRequest[];
  page?: Paginated<never>['page'];
}

export interface AppNotification {
  id: string;
  type?: string;
  title: string;
  body?: string;
  read: boolean;
  archived?: boolean;
  createdAt: string;
  /** Optional deep-link payload (bookingId, requestId…). */
  data?: Record<string, unknown>;
}

export type NotificationAction = 'READ' | 'UNREAD' | 'ARCHIVE' | 'UNARCHIVE' | 'MUTE' | 'UNMUTE';

/** PATCH /notifications/{notificationId} (UpdateNotificationDto) */
export interface UpdateNotificationPayload {
  action: NotificationAction;
}

/** GET /notifications query filters (cursor-paginated). */
export interface NotificationListFilters {
  unread?: boolean;
  includeArchived?: boolean;
  limit?: number;
  cursor?: string;
}

export interface NotificationPreference {
  category: string;
  push: boolean;
  email: boolean;
  sms: boolean;
}

export interface PrivacySettings {
  profileVisible: boolean;
  allowMessages: boolean;
  showActivity: boolean;
  showPresence: boolean;
}

export interface Conversation {
  id: string;
  title?: string;
  participants?: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
  lastMessage?: Message;
  unreadCount?: number;
  updatedAt?: string;
}

export type MessageAttachmentType =
  | 'TEXT'
  | 'LOCATION'
  | 'VENUE_CARD'
  | 'BOOKING_CARD'
  | 'CONFIRMATION_PROMPT';

/** Shared card inside a message (venue/booking id, coordinates…). */
export interface MessageAttachment {
  type: MessageAttachmentType;
  payload?: Record<string, unknown>;
}

export interface Message {
  id: string;
  conversationId?: string;
  senderId: string;
  senderName?: string;
  body: string;
  attachments?: MessageAttachment[];
  createdAt: string;
  mine?: boolean;
}

/** POST /conversations/{conversationId}/messages (SendMessageDto) */
export interface SendMessagePayload {
  body?: string;
  attachments?: MessageAttachment[];
}

export type TicketStatus = 'OPEN' | 'PENDING_USER' | 'PENDING_INTERNAL' | 'RESOLVED' | 'CLOSED';

export interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  description?: string;
  status?: TicketStatus;
  createdAt?: string;
}

/** POST /support/tickets (CreateTicketDto) */
export interface CreateTicketPayload {
  category: string; // e.g. "BOOKING"
  subject: string;
  description: string;
}

/** GET /support/tickets query filters (cursor-paginated). */
export interface TicketListFilters {
  status?: TicketStatus;
  /** "me" (default) or support-queue scopes. */
  scope?: string;
  limit?: number;
  cursor?: string;
}

/** POST /auth/sessions/revoke (RevokeSessionDto) */
export interface RevokeSessionPayload {
  /** Session id to revoke; omit with allOthers=true. */
  sessionId?: string;
  /** Revoke all sessions except the current one. */
  allOthers?: boolean;
}

/** GET /payments/module-status */
export interface PaymentsModuleStatus {
  module: string;
  ready: boolean;
  plannedEndpoints?: string[];
}

export type UploadKind = 'avatar' | 'venue_photo' | 'review_photo' | 'post_media';

/** POST /media/upload-intents (CreateUploadIntentDto) */
export interface CreateUploadIntentPayload {
  kind: UploadKind;
  contentType: string; // e.g. "image/jpeg"
  sizeBytes?: number;
}

/** POST /media/upload-intents response — presigned PUT target. */
export interface UploadIntent {
  mediaId: string;
  uploadUrl: string;
  headers?: Record<string, string>;
}

/** POST /media/{mediaId}/complete (CompleteUploadDto) */
export interface CompleteUploadPayload {
  sizeBytes?: number;
  /** Optional checksum reported by the client. */
  checksum?: string;
}

/** GET /media/{mediaId} — processing status and public URL (tolerant shape). */
export interface MediaStatus {
  mediaId: string;
  status: string; // e.g. "processing" | "ready"
  url?: string;
}

// ---------------------------------------------------------------------------
// Tournaments (server enums)
// ---------------------------------------------------------------------------

/** Server-side enum — the `status` filter on GET /tournaments. */
export type ServerTournamentStatus =
  | 'DRAFT'
  | 'PUBLISHED'
  | 'REGISTRATION_CLOSED'
  | 'COMPLETED'
  | 'CANCELLED';

// NOTE: Owner-module DTOs were removed 2026-07-16 — venue owners are managed
// outside this app (separate system); the mobile client is player-only.
