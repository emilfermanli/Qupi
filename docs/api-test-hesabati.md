# QUPI — API Test Hesabatı

**Tarix:** 2026-07-15
**Backend:** `https://qupi-backend-production.up.railway.app/v1` (`.env`-dəki `EXPO_PUBLIC_API_URL`)
**Metod:** Tətbiqin kodda çağırdığı bütün endpoint-lər birbaşa HTTPS ilə, birdəfəlik
test istifadəçisi adına yoxlanıldı. Auth endpoint-ləri (istəyə əsasən) test
edilmədi — yalnız token almaq üçün `POST /auth/register` istifadə olundu (işləyir, 201).

> Qeyd: test zamanı backend-də 4 birdəfəlik istifadəçi yaradıldı
> (`apitest…@qupitest.dev`). Booking/elan kimi zibil data yaranmadı, çünki
> venue seed-i olmadığından yaratma axınları icra oluna bilmədi (bax §4).

---

## 1. Xülasə

| Kateqoriya | Say |
|---|---|
| ✅ İşləyir (200/201) | 17 |
| ⚠️ İşləyir, amma klientlə uyğunsuzluq var | 3 |
| ❌ API mövcud deyil (404) | 6 |
| 🚫 Data olmadığından test edilə bilmədi | 8 |
| 📵 Klientdə ümumiyyətlə API çağırışı yoxdur | 6 sahə |

---

## 2. ✅ İşləyən endpoint-lər

| Endpoint | Status | Qeyd |
|---|---|---|
| `GET /users/me` | 200 | |
| `PATCH /users/me/profile` | 200 | |
| `PATCH /users/me/preferences/sports` | 200 | `["FOOTBALL"]` qəbul etdi |
| `PATCH /users/me/skill-level` | 200 | `BEGINNER` qəbul etdi |
| `GET /users/me/payment-methods` | 200 | `items: []` |
| `GET /users/me/saved-venues` | 200 | `items: []` |
| `POST /users/me/saved-venues/:id` | — | venue olmadığından yoxlanmadı |
| `GET /home?city=Baku` | 200 | `nearbyVenues: []`, `lookingForPlayers: []` — **boş** |
| `GET /sports/categories` | 200 | `categories: []` — **boş** |
| `GET /venues` | 200 | `items: []` — **boş** (klient parametrləri `sport,q,distanceKm…` qəbul olunur) |
| `GET /bookings?status=CONFIRMED` | 200 | yalnız BÖYÜK hərflə (bax §3.1) |
| `GET /payments/module-status` | 200 | `ready: true`; planlaşdırılan payment endpoint-lərini sadalayır |
| `GET /community/feed` | 200 | `posts: []` — **boş** |
| `GET /player-requests` | 200 | `items: []` — **boş** |
| `GET /tournaments` | 200 | `items: []` — **boş** |
| `GET /conversations` | 200 | `items: []` — **boş** |
| `GET /notifications` | 200 | `items: [], unreadCount: 0` (klient hələ çağırmır) |
| `POST /media/upload-intents` | 201 | düzgün body ilə (bax §3.3); presigned PUT URL qaytarır |

---

## 3. ⚠️ Xəta qaytaranlar / klient-server uyğunsuzluqları

### 3.1 `GET /bookings?status=confirmed` → 400 — **KLİENT BUG-I**

```json
{"error":{"code":"BAD_REQUEST","message":"status must be one of the following values: PENDING, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW, RESCHEDULE_REQUESTED"}}
```

Klient kiçik hərflə göndərir (`useBookings('confirmed')`,
`src/features/bookings/api.ts:61`), server BÖYÜK hərf enum istəyir.
**Düzəliş:** sorğudan əvvəl `status?.toUpperCase()` (skillLevel-də bu artıq edilir).
Bookings ekranı real backend-də bu səbəbdən heç nə göstərməyəcək.

### 3.2 Səhifələmə forması fərqlidir (kritik deyil)

Server siyahıları cursor ilə qaytarır: `{ "items": [...], "page": { "limit": 20, "nextCursor": null } }`.
Klientin `Paginated<T>` tipi `{ items, total, page, pageSize }` gözləyir.
Kod `data.items`-dən oxuduğu üçün sınmır, amma `total` heç vaxt olmayacaq və
"load more" üçün `nextCursor` istifadə edilməlidir. Əlavə: server `page/pageSize`
query parametrlərini **rədd edir** (`property page should not exist` — 400) —
klient hazırda bunları göndərmir, gələcəkdə də göndərməməlidir.

### 3.3 `POST /media/upload-intents` — fərz edilən kontrakt səhv idi

`purpose` sahəsi ilə → 400:

```json
{"error":{"code":"BAD_REQUEST","message":"property purpose should not exist, kind must be one of the following values: avatar, venue_photo, review_photo, post_media"}}
```

Düzgün body: `{ "contentType": "image/jpeg", "kind": "post_media" }` → 201:

```json
{"data":{"mediaId":"…","storageKey":"…","upload":{"method":"PUT","url":"…","headers":{"Content-Type":"image/jpeg"},"expiresInSeconds":900}}}
```

`src/lib/api/types.ts`-dəki `UploadIntent` tipi (şərh də deyir: "shape assumed")
bu real formaya uyğunlaşdırılmalıdır. Diqqət: `kind` enum-unda story/team-request
üçün dəyər yoxdur — TZ-dəki story/team şəkilləri üçün backend enum genişlətməlidir.

### 3.4 ID formatı — bütün `:id` route-ları UUID tələb edir

Fake id ilə bütün detal sorğuları eyni cavabı verir:

```json
{"error":{"code":"BAD_REQUEST","message":"Validation failed (uuid is expected)"}}
```

Bu route-ların mövcudluğunu təsdiqləyir (`/bookings/:id`, `/community/posts/:id`,
`/player-requests/:id`, `/tournaments/:id`). Amma o deməkdir ki, mock-dakı `v1`,
`b1`, `pr1` kimi id-lər real rejimdə heç vaxt işləməyəcək — mock-dan real-a
keçiddə ekranlar arası ötürülən id-lər yalnız serverdən gələn UUID-lər olmalıdır.

---

## 4. 🚫 Data olmadığından test edilə bilməyənlər

Backend-də **heç bir venue/sport/post/tournament seed-i yoxdur** — bütün
kataloqlar boşdur. Buna görə aşağıdakı yaratma-zənciri real id-lərlə yoxlanıla bilmədi:

| Endpoint | Səbəb |
|---|---|
| `GET /venues/:id` | venue yoxdur |
| `GET /venues/:id/availability` | venue yoxdur |
| `POST/DELETE /users/me/saved-venues/:id` | venue yoxdur |
| `POST /bookings/quote` | real `venueId/courtId` (UUID) lazımdır |
| `POST /bookings` və `/bookings/:id/{cancellations,reschedule-requests,reviews}` | booking yaratmaq mümkün olmadı |
| `POST /player-requests` | real `bookingId` lazımdır (fake → `400 bookingId must be a UUID`) |
| `POST /player-requests/:id/join` | açıq elan yoxdur |
| `POST /tournaments/:id/registrations` | turnir yoxdur |

**Nəticə:** real rejimdə Home "Nearby venues", Explore, Community feed,
Tournaments — hamısı boş görünəcək. Backend-ə **seed data** lazımdır
(ən azı 3–5 venue + court-lar, bir neçə post/tournament), yoxsa
mobil tərəfin real inteqrasiya testi mümkün deyil.

---

## 5. ❌ API-si ümumiyyətlə mövcud olmayanlar (404)

Hamısı `docs/backend-texniki-tapsiriq.md`-də spesifikasiya olunub:

| Endpoint | Xəta | Funksiya |
|---|---|---|
| `GET /team-requests` | `Cannot GET /v1/team-requests` | «Komanda tap» siyahısı |
| `POST /team-requests` | `Cannot POST /v1/team-requests` | «Komanda tap» elanı (P0) |
| `GET /community/stories` | `Cannot GET /v1/community/stories` | Community story-ləri (P1) |
| `POST /ai/meal-scans` | `Cannot POST /v1/ai/meal-scans` | Kalori skaneri (P1) |
| `GET /ai/coach-plans` | `Cannot GET /v1/ai/coach-plans` | Məşq məsləhətçisi (P2) |
| `GET /users/me/body-metrics/history` | `Cannot GET …` | BMI tarixçəsi (P2) |

Bu funksiyalar hazırda tətbiqdə **mock rejimdə işləyir** (`mockServer.ts`) —
istifadəçi real backend-ə keçəndə bu ekranlar xəta verəcək.

---

## 6. 📵 Klientdə heç bir API çağırışı olmayan hissələr

Bunlar üçün kodda ümumiyyətlə sorğu yoxdur — tam lokal/statik:

| Sahə | Vəziyyət |
|---|---|
| **Stories** (Community) | `STORIES` massivi kliente yazılıb; baxış/yaratma serverə getmir |
| **Qupi AI — kalori skaneri** | Şəkil heç yerə yüklənmir; nəticə lokal mock siyahıdan seçilir |
| **Qupi AI — BMI** | Tam lokal hesablama (dizayn belədir); tarixçə saxlanmır |
| **Qupi AI — Coach** | Planlar klientdə statik (`features/ai/data.ts`) |
| **Notifications zəngi** | Header-lərdəki zəng heç nə açmır; `GET /notifications` backend-də VAR, klient istifadə etmir |
| **Inbox söhbət detalı** | Sətirlərə toxunmaq heç nə açmır; `/conversations/:id/messages` klientdə çağırılmır |

Əlavə statik sətirlər: Settings-də Language / Terms / Privacy — funksionallıq yoxdur.

---

## 7. Tövsiyələr (prioritetlə)

1. **Klient düzəlişi (1 sətir):** bookings `status`-u upper-case göndər (§3.1).
2. **Backend seed data:** venue/court/sport kataloqu olmadan heç bir axın test edilə bilmir (§4).
3. **Klient tipi:** `UploadIntent` sorğusunu `kind` enum-una uyğunlaşdır (§3.3).
4. **P0 backend işi:** `/team-requests` (TZ §1) — ekran hazırdır, yalnız API çatışmır.
5. Real keçiddən əvvəl mock id-lərdən asılı naviqasiyaları UUID-lərlə yoxla (§3.4).
6. Notifications ekranı üçün backend hazırdır — klient tərəfi planlaşdırıla bilər (§6).
