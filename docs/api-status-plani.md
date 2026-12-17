# QUPI — API qoşulma statusu və mock-suz iş planı (2026-07-16)

## Hazırkı rejim

`.env` → `EXPO_PUBLIC_API_URL=https://qupi-backend-production.up.railway.app/v1`

App **artıq real backend rejimindədir**. Mock server (`src/lib/api/mockServer.ts`) yalnız bu URL boş olanda işə düşür — hazırda **heç bir sorğu mock-a getmir**. Aşağıdakı "mock/statik" maddələr network sorğusu deyil, ekranlarda kodda yazılmış statik məlumatlardır.

Vacib xatırlatma: backend kataloqları **hələ boşdur** (15 iyul testi — venues/tournaments/posts = 0). Ekranların boş görünməsi mock problemi deyil, seed problemidir.

---

## 1 ✅ Backend-ə TAM qoşulub və UI istifadə edir (54 endpoint)

| Modul | Endpointlər | İstifadə yeri |
|---|---|---|
| Auth | register, login, tokens/refresh, logout, phone-verifications (+confirm), password-reset-requests, password-resets/confirm, sessions/revoke | sign-up, sign-in, verify, forgot/reset-password, Settings → "Sign out other devices" |
| Users | GET me; PATCH profile / preferences/sports / skill-level / privacy; notification-preferences GET+PATCH; payment-methods GET+DELETE; saved-venues GET/POST/DELETE | profile, edit-profile, favorite-sports, skills, Settings (privacy + bildiriş cədvəli), payment-methods, saved-venues |
| Discovery | GET home, sports/categories, venues, venues/{id}, venues/{id}/availability | ana səhifə (kateqoriyalar, nearby, players), explore trending, venues siyahısı, venue detalı, booking slotları |
| Bookings | quote, create, list, detail, cancellations, reschedule-requests, reviews | booking axını, bookings, booking-details, cancel, reschedule, rate-review |
| Payments | module-status | payment ekranı |
| Notifications | GET list, PATCH (read/arxiv), DELETE | notifications ekranı + header zəng ikonları |
| Media | upload-intents, {id}/complete, GET {id} | edit-profile avatar yükləmə |
| Community | feed, posts/{id} | community tabı, post detalı |
| Player requests | list, detail, create, join | community Open Play, player-request, new-player-request, my-player-requests |
| Messaging | conversations, messages GET+POST | inbox, chat |
| Tournaments | list, detail, registrations | community Tournaments, tournament, join-tournament, my-tournaments |
| Support | tickets POST+GET+DELETE | help → Report a Problem (support-tickets ekranı) |

## 2 🔌 API qatı hazırdır, UI istifadə etmir

| Modul | Endpointlər | Qeyd |
|---|---|---|
| Health | GET /health, /health/ready | `checkHealth()` diaqnostika utili — səhifə tələb etmir |

Əhatə olunmayan (şüurlu): **admin** (istəyə görə), **webhooks ×2** (server-to-server), **owner ×12** — **16.07.2026 qərarı: owner girişi bu app-dan olmayacaq**, owner API qatı layihədən silindi (venue sahibləri ayrıca sistemdən idarə olunacaq). Sign-up-dan da "Venue Owner" seçimi çıxarıldı — hamı player kimi qeydiyyatdan keçir.

## 3 ❌ Backend-də ENDPOINT YOXDUR — app-da statik/yarımçıq qalan yerlər

Bunlar mock-suz işləyə bilməz, çünki server tərəfi mövcud deyil (əksəriyyəti `docs/backend-texniki-tapsiriq.md`-də backend üçün spec olunub):

| # | Funksiya | Hazırkı vəziyyət | Real rejimdə nəticə |
|---|---|---|---|
| 1 | Team requests (`/team-requests`) | hook var, backend 404 | **new-team-request ekranı xəta verir** — ən kritik |
| 2 | Community stories | `STORIES` statik massiv (`features/community/data.ts`) | statik şəkillər görünür |
| 3 | Post comment yazmaq / like | endpoint yox — post detalı read-only saxlanılıb | oxumaq işləyir, yazmaq yoxdur |
| 4 | Venue reviews siyahısı | `useVenueReviews` boş massiv qaytarır (endpoint yox) | venue-da yalnız reviewCount |
| 5 | AI assistant (`/ai/*`) | ekran var, backend yox | statik/işləməyən |
| 6 | Payment method əlavə etmək | backend "plannedEndpoints" — yalnız DELETE var | kart əlavə etmə yoxdur |
| 7 | User stats | ayrıca endpoint yox — `/users/me`-dən best-effort | çox güman 0-lar görünür |
| 8 | Qupi Store Orders (profil sətri) | endpoint yox | ölü keçid |
| 9 | Profil badges ("Top Player"…) | `ProfileScreen`-də hardcode | statik görünür |
| 10 | Explore kateqoriya sayları ("12 Venues"…) | `ExploreScreen` TILES hardcode | statik saylar (sports/categories `venuesAvailable` verir — bağlamaq olar) |
| 11 | Account delete (`DELETE /me`) | settings çağırır, Swagger-də yoxdur | xəta verəcək |

## 4 📋 İş planı — "hər şey backend üzərindən"

**A. Dərhal (app tərəfi) — ✅ HAMISI EDİLDİ (16.07.2026):**
1. ✅ Explore kateqoriyaları `GET /sports/categories`-in `venuesAvailable` dəyərindən qurulur (statik TILES silindi; API boşdursa grid gizlənir).
2. ✅ Backend-siz giriş nöqtələri gizlədildi: create menyusunda "Find a Team" və "Host Tournament" (screens/hooks qalır), Home-dakı AI FAB, profil badges, "Qupi Store Orders" sətri, "Delete Account" düyməsi. HostTournamentCard da community-dən çıxarıldı. **İstisna (user qərarı):** community stories strip QALIR — statik placeholder kimi, stories API-si sonra yazılacaq.
3. ✅ Owner API qatı silindi (bax bölmə 2). `mockServer.ts` saxlanıldı — real URL olduqca heç vaxt işləmir, development fallback-i kimi qalır.

**B. Backend-dən asılı (backend-texniki-tapsiriq.md prioritetləri):**
1. P0: `/team-requests` CRUD; conversations unread/read tamamlanması.
2. P1: stories GET; post comments/likes endpointləri; venue reviews GET.
3. P2: `/users/me/stats` (və ya /users/me-də stats), payment method create, `DELETE /users/me` (account delete), AI endpointləri.

**C. Data (istifadəyə vermək üçün mütləq):**
1. Railway DB-yə `npx prisma db seed` (admin hesabı yaranır) → sonra `scripts/seed-remote.py` admin env-lərlə — venue-lar APPROVE olunub siyahıya düşsün.
2. Bunsuz bütün kataloq ekranları boş qalacaq (mock günahkar deyil).

---
*Mənbə: Swagger (docs/swagger-ui-init.js, 68 path), 2026-07-15 canlı API test hesabatı (docs/api-test-hesabati.md), 2026-07-16 tam inteqrasiya sessiyası.*
