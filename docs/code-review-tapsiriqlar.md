# QUPI — Səhifə-səhifə Code Review Tapşırıqları və Nəticələri

**Tarix:** 2026-07-16 · **Əhatə:** 39 route (bütün səhifələr) + paylaşılan infra
**Severity:** 🔴 Critical (funksiya sınır / crash) · 🟡 Medium (yanlış davranış, edge case) · 🟢 Low (kosmetik, təmizlik)
**Qeyd:** "✅ düzəldildi" — bu review zamanı fix tətbiq olunub; digər tapıntılar qeyd olaraq qalır.

Scope-dan çıxarılanlar: `join-tournament` tip xətası (ayrıca task), bookings status-casing bugı (paralel sessiyada düzəldilir).

---

## ① (auth) — 5 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `index` (Sign In) | Login axını, xəta göstərimi, token saxlama, boş input validasiyası | ✅ |
| `sign-up` | Register payload (fullName/userType/acceptedTerms), validasiya, verify-ə keçid | ✅ |
| `verify` | OTP input, resend, phone param ötürülməsi, uğurda yönləndirmə | ✅ |
| `forgot-password` | identifier göndərilməsi, uğur/xəta halları | ✅ |
| `reset-password` | code+newPassword axını, param itməsi, sign-in-ə qayıdış | ✅ |

### Tapıntılar
- 🟡 **✅ düzəldildi** — `src/app/(auth)/sign-up.tsx:18`: qalıq `.then(res => console.log(res))` auth cavabını (access/refresh tokenlərlə birlikdə!) Metro konsoluna yazırdı.
- 🟡 **✅ düzəldildi** — `src/app/(auth)/verify.tsx`: OTP təsdiqindən sonra istifadəçinin `phoneVerified` statusu yaddaşda köhnə qalırdı — Settings restart-a qədər "Verify Phone" göstərirdi. İndi təsdiqdən sonra `/users/me` yenidən çəkilib `setUser` edilir.
- 🟢 `src/app/(auth)/reset-password.tsx:16` — `identifier` param itəndə submit səssiz no-op olur (istifadəçiyə heç nə deyilmir).
- 🟢 `SignInScreen` `loading` prop-u almır — login gedərkən düymədə spinner görünmür (double-submit route-da `if (loading) return` ilə qorunub).
- 🟢 `src/lib/auth/tokenStorage.ts:20` — yeni auth cavabında `refreshToken` olmayanda köhnə refresh token silinmir (stale token qalır).

## ② (tabs) — 4 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `home` | useHome params, boş data halı, FAB/inbox naviqasiyası, kateqoriya seçimi | ✅ |
| `explore` | kateqoriya naviqasiyası, statik data uyğunluğu | ✅ |
| `community` | feed/tab state, stories viewer (timer, index sync), boş feed | ✅ |
| `profile` | user datası, stats, logout axını, naviqasiya | ✅ |

### Tapıntılar
- 🟡 **✅ düzəldildi** — `src/lib/api/mappers.ts` (`mapUser`): real backend TƏK `skillLevel` enum göndərir, mapper onu tamamilə ignor edirdi → Profile ekranında səviyyə həmişə "—" görünürdü. İndi `skillLevel` sevimli idmanlar üzərinə fan-out edilib `skills` xəritəsi kimi verilir (Skills ekranı da bundan faydalanır).
- 🟡 **✅ düzəldildi** — `src/features/venues/api.ts` (`sportLabel`): real backend idman açarlarını UPPERCASE göndərir ("FOOTBALL") → Profile və kartlarda "FOOTBALL" kimi kobud görünürdü. Açar lowercase-ə normalizə edildi.
- 🟢 `home` — `useDeviceLocation` icazə rədd olunanda səssizcə city-yə düşür (düzgün davranış, təsdiqləndi); `enabled: ready` double-fetch-in qarşısını alır.
- community/stories — bu sessiyada yazıldığı üçün ayrıca yoxlanıldı: timer cleanup, index sync, seen-state OK.

## ③ (discovery) — 3 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `venues` | filter param ötürülməsi, boş nəticə, venue açılışı | ✅ |
| `venue` | id param, availability tarix seçimi, saxlama toggle, reserve axını | ✅ |
| `saved-venues` | unsave optimistic update, boş siyahı | ✅ |

### Tapıntılar
- 🟡 `src/app/(discovery)/venue.tsx:16` — `id` param itəndə mock id `'olympic-star'`-a fallback edir; real backend UUID istəyir → 400 + yarımçıq ekran. Boş/xəta halı dizaynı ilə birlikdə həll olunmalıdır (davranış dəyişikliyi → yalnız qeyd).
- 🟢 `useVenueReviews` həmişə `[]` qaytarır — backend-də venue-reviews endpoint-i yoxdur (şüurlu qərar, kodda sənədləşib).
- 🟢 `venues.tsx` — URL param-ları `Number()` ilə çevrilir; qeyri-rəqəm gələrsə `NaN` filter-ə gedir (yalnız filter UI-dan gəldiyi üçün praktik risk aşağıdır).

## ④ (booking) — 8 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `booking` | slot seçimi, quote, tarix generasiyası, court seçimi | ✅ |
| `bookings` | status tabları, boş siyahı, detala keçid | ✅ |
| `booking-details` | status-dependent düymələr, param, cancel/reschedule keçidləri | ✅ |
| `cancel-booking` | refund hesablanması, reason seçimi, mutasiya | ✅ |
| `reschedule` | yeni slot seçimi, sorğu payload-ı | ✅ |
| `payment` | məbləğ hesablanması, kart forması, pay axını | ✅ |
| `payment-methods` | siyahı, silmə | ✅ |
| `confirmation` | param-lardan məlumat, home-a qayıdış | ✅ |

### Tapıntılar
- 🟡 **✅ düzəldildi** — `src/app/(booking)/reschedule.tsx:31`: availability **booking-in öz court-u üçün deyil**, venue-nun ilk court-u üçün çəkilirdi — istifadəçi başqa court-un boş saatlarını seçə bilərdi. İndi `booking.courtId` ötürülür.
- ✔️ Kontraktlar Postman kolleksiyası ilə tutuşduruldu: reschedule `requestedStartsAt` ✓, cancel `reason` ✓, review `rating/tags/comment` ✓ — hamısı düzgündür.
- ✔️ `useBookings` status-u artıq UPPERCASE göndərir (paralel sessiyanın düzəlişi burdadır); mock da case-insensitive müqayisə edir — konflikt yoxdur.
- 🟢 `payment.tsx` — şüurlu `Redirect /home` (backend-də payment-intent yoxdur, kodda sənədləşib).
- 🟢 `reschedule.tsx:27` — `buildDates()` hər render-də çağırılır (booking.tsx-dəki kimi `useMemo` olmalıdır; funksional təsiri yoxdur).
- 🟢 `confirmation.tsx` — `booking.price.toFixed(2)` price=0 halında "0.00" göstərir (backend price verməsə); mapBooking defaultları qoruyur.

## ⑤ (social-community) — 6 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `inbox` | boş siyahı, unread, vaxt formatı | ✅ |
| `player-request` | id param, join axını, dolu/bağlı status | ✅ |
| `my-player-requests` | filter (mine), boş hal | ✅ |
| `post` | id param, komment göndərmə (real API yoxdur — davranış) | ✅ |
| `rate-review` | rating seçimi, submit | ✅ |
| `create` (modal) | 3 seçimin naviqasiyası | ✅ |

### Tapıntılar
- 🟡 **✅ düzəldildi** — `src/app/(social)/my-player-requests.tsx:9`: `useMyPlayerRequests()` user id-siz çağırılırdı — filter `organizer.id === myUserId` heç vaxt uyğun gəlmirdi, **istifadəçinin öz yaratdığı elanlar "My Player Requests"-də görünmürdü** (yalnız qoşulduqları görünürdü). İndi `useAuth().user?.id` ötürülür.
- 🟢 `rate-review.tsx:20` — `bookingId` param itəndə submit səssiz no-op (reset-password ilə eyni nümunə).
- ✔️ `post.tsx` — read-only davranış şüurludur (backend-də komment/like endpoint-i yoxdur, kodda sənədləşib).

## ⑥ (tournaments) — 4 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `tournament` | id param, register keçidi, dolu/bağlı hal | ✅ |
| `join-tournament` | payload, ödəniş metodu | ✅ |
| `new-tournament` | form state, publish (real API yoxdur — davranış) | ✅ |
| `my-tournaments` | filter, boş hal | ✅ |

### Tapıntılar
- ✔️ `join-tournament` köhnə tip xətası **artıq düzəlib** (payload indi `participants: [{fullName}]` göndərir, tsc təmiz) — ayrıca task bağlandı.
- 🟢 `join-tournament` — Postman kolleksiyasında registration body boşdur `{}`; klientin göndərdiyi `teamName/participants` sahələrinin server tərəfindən qəbulu real turnir olmadığından yoxlanıla bilmədi (seed-dən sonra yoxla).
- ✔️ `new-tournament` publish → "Coming soon" alert — şüurlu (backend-də yaratma endpoint-i yoxdur).

## ⑦ (create axınları) — 2 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `new-player-request` | booking seçimi (boş halda submit!), payload, publish | ✅ |
| `new-team-request` | validasiya, photo, availability, mutasiya | ✅ |

### Tapıntılar
- 🟡 **✅ düzəldildi** — `src/features/create/NewPlayerRequestScreen.tsx`: confirmed booking olmayanda Publish düyməsi aktiv görünürdü, amma basanda səssiz heç nə etmirdi. İndi booking seçilməyəndə düymə solğun (disabled) görünür.
- 🟢 `NewPlayerRequestScreen` — "Sport Type / Specific Position / Contact Method" SelectField-ləri statikdir, dəyərləri payload-a getmir (position/contactMethod backend qəbul edir — gələcəkdə bağlanmalıdır).
- ✔️ `new-team-request` — bu sessiyada yazılıb; submit-disabled, image-picker cancel halı, mutasiya error handling yoxlanıldı.

## ⑧ (account) — 5 səhifə

| Səhifə | Tapşırıq | Status |
|---|---|---|
| `settings` | tema toggle, delete account, logout | ✅ |
| `edit-profile` | form ilkin dəyərləri, save payload, avatar | ✅ |
| `favorite-sports` | seçim state, save | ✅ |
| `skills` | səviyyə seçimi (server tək skillLevel!), save | ✅ |
| `help` | statik kontent, kontakt linklər | ✅ |

### Tapıntılar
- 🔴 **✅ düzəldildi** — `src/features/profile/api.ts` + `(account)/favorite-sports.tsx` + `(account)/skills.tsx`: real backend bu PATCH-lərə cavabda YALNIZ dəyişən sahəni qaytarır (`{"favoriteSports":[...]}` / `{"skillLevel":"..."}` — canlı serverdə təsdiqlənib). Route-lar bu cavabı `mapUserResponse` ilə TAM user kimi `setUser`-ə verirdi → **idman/səviyyə yadda saxlanan kimi istifadəçinin adı, telefonu, bütün profili yaddaşda boşalırdı**. Mock tam user qaytardığı üçün bug mock rejimdə görünmürdü. İndi hook-lar yalnız dəyişən datanı qaytarır, route-lar mövcud user-ə merge edir.
- 🟡 **✅ düzəldildi** — `src/features/profile/EditProfileScreen.tsx`: Phone/Email sahələri redaktə oluna bilirdi, amma `PATCH /users/me/profile` bu sahələri qəbul etmir — dəyişikliklər səssiz itirdi. Sahələr `editable={false}` edildi (dəyişmə axını backend-də verification tələb edir, hələ yoxdur).
- ✔️ `settings` — tema toggle bu sessiyada yazılıb/yoxlanıb; delete-account təsdiq dialoqu + `DELETE /me` + signOut düzgündür.

## ⑨ (modals + infra) — 2 səhifə + paylaşılan kod

| Sahə | Tapşırıq | Status |
|---|---|---|
| `filters` | slider dəyərləri, apply param-ları, reset | ✅ |
| `ai` | skaner timer, BMI hesablanması, coach seçimi | ✅ |
| `lib/api` (client, mock) | refresh axını, error normalizasiyası, mock uyğunluğu | ✅ |
| `lib/auth` | AuthGate route qorunması, token bərpası | ✅ |
| `theme` | dark-mode token istifadəsi, switch axını | ✅ |

### Tapıntılar
- ✔️ `lib/api/client.ts` — 401 → single-flight refresh + bir retry, uğursuzluqda clearTokens + session-expired: düzgündür. Envelope unwrap, error normalizasiyası, `''` param-ların atılması yoxlanıldı.
- 🟢 `client.ts:206` — 200 + boş body halında `res.json()` atar (yalnız 204 idarə olunur); backend həmişə JSON qaytardığı üçün praktik risk aşağıdır.
- ✔️ `filters.tsx` — `dismiss()` + `push('/venues')` axını və param serializasiyası düzgündür; boş `sport: ''` param client-də atılır.
- ✔️ `ai` — skaner timer cleanup, unmount qorunması, BMI validasiya sərhədləri (100–250 sm / 25–300 kq) bu sessiyada yazılıb, təkrar yoxlanıldı.
- ✔️ `theme` — dark-mode fan-out və `asyncRoutes` asılılığı sənədləşib; Colors.white yalnız həqiqi-ağ yerlərdə qalıb.

---

## UI Header Audit (2026-07-16) — bütün səhifələr unifikasiya olundu

**Standart:** yeni `src/components/ui/ScreenHeader.tsx` — 24px chevron / 40×40 toxunma sahəsi,
56px sıra + daxili top SafeArea, `Spacing.lg` kənarlar, h2 başlıq həqiqi mərkəzdə,
sağ ikonlar 22px, header avatarı 40 (coral ring), wordmark hər yerdə "Qupi" (italik).

**Miqrasiya olunanlar (25+ ekran):**
- *Title-header:* Settings, MyActivity, MyBookings, SavedVenues, PostDetails, VenueList (sağda filter),
  Inbox, EditProfile (sağda kamera), Help, JoinTournament, TournamentDetails, RateReview,
  PlayerRequestDetails, BookingDetails (sağda share), PaymentMethods, CancelBooking, Reschedule,
  Skills, FavoriteSports.
- *Wordmark-flow:* VenueHeader (share+heart), BookingHeader (title+help), PaymentHeader (kilid),
  CreateTournament, NewPlayerRequest, FindTeam (hamısında avatar 40 coral).
- *Modallar:* CreateMenu (title+X), Filters (Reset solda, title mərkəzdə, X sağda),
  AI (badge `left` slotunda + X); ikiqat SafeArea aradan qaldırıldı.
- *AuthShell:* 24px chevron, 40×40, 56px sıra.
- *Tab header-ləri (brend qalır, ölçülər eyniləşdi):* Home/Community/Explore/Profile —
  "Qupi" italik, ikonlar 22px 40×40, avatar 40 coral, `paddingVertical: Spacing.sm`.

**Simulyator yoxlaması (iPhone 16e, mock rejim):** sign-in, home, community (stories switch üstündə),
inbox, profile, settings, AI modalı — light VƏ dark modda screenshot-larla təsdiqləndi;
Dark Mode toggle → persist → reload axını canlı işlədi; location icazə dialoqu da təsdiqləndi.

**Test zamanı tapılan əlavə bug:**
- 🔴 **✅ düzəldildi** — `src/lib/api/client.ts` (`apiFetch`): `buildUrl` MOCK yoxlamasından
  ƏVVƏL çağırılırdı → `EXPO_PUBLIC_API_URL` boş olanda `new URL('/auth/login')` `TypeError:
  Invalid URL` atırdı — **mock rejim tamamilə sınıq idi** (indiyədək görünməyib, çünki .env-də
  həmişə real URL olub). URL qurulması mock branch-dən sonraya keçirildi.

---

## Xülasə

**Cəmi tapıntı: 20** — 1×🔴 Critical, 7×🟡 Medium, 8×🟢 Low, 4×✔️ təsdiq/qeyd.
**Düzəldildi: 8** (1 critical + 7 medium). tsc: 0 xəta · eslint: 0 xəta (7 köhnə xəbərdarlıq).

Ən vacib 5 tapıntı:
1. 🔴 **Profil silinməsi** — idman/səviyyə yadda saxlayanda user state boşalırdı (real backend-də) → düzəldildi.
2. 🟡 **My Player Requests boş** — user id ötürülmədiyi üçün öz elanların görünmürdü → düzəldildi.
3. 🟡 **Reschedule səhv court** — başqa court-un saatları göstərilirdi → düzəldildi.
4. 🟡 **Token log sızması** — sign-up cavabı (tokenlərlə) konsola yazılırdı → düzəldildi.
5. 🟡 **Edit Profile phone/email itkisi** — redaktə olunub saxlanmayan sahələr → deaktiv edildi.

Düzəldilməmiş qalanlar (dizayn qərarı tələb edir): venue.tsx mock-id fallback (🟡),
reset-password/rate-review səssiz no-op-lar (🟢), SignIn loading göstəricisi (🟢),
tokenStorage stale refresh (🟢), NewPlayerRequest statik SelectField-lər (🟢).
