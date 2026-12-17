# QUPI — Backend Texniki Tapşırığı (yeni funksionallıq)

**Tarix:** 2026-07-15
**Əhatə:** Mobil tətbiqə son əlavə olunan funksiyaların backend tərəfi:
komanda tapmaq (Team Requests), Inbox/söhbətlər, Community story-ləri, Qupi AI
(kalori skaneri, BMI, məşq məsləhətçisi) və istifadəçi tema seçimi.

Mobil tərəf hazırda bu funksiyaları **mock rejimdə** işlədir
(`src/lib/api/mockServer.ts`). Backend hazır olan kimi yalnız
`EXPO_PUBLIC_API_URL` dəyişəcək — ona görə aşağıdakı kontraktlar mövcud
konvensiyalarla eynidir.

---

## 0. Ümumi konvensiyalar (mövcud backend ilə eyni)

- Base URL `/v1`, auth: `Authorization: Bearer <accessToken>`.
- Bütün cavablar `{ "data": ..., "meta": {...} }` zərfində (klient avtomatik açır).
- Xəta formatı: `{ "error": { "code": "...", "message": "..." }, "meta": {...} }`.
- Siyahılar: `{ "items": [...], "total": n, "page": n, "pageSize": n }`
  (klientdəki `Paginated<T>`).
- Tarixlər ISO-8601 UTC.
- Şəkillər mövcud **media axını** ilə: `POST /media/upload-intents` →
  presigned URL-ə yükləmə → sorğularda `mediaId` göndərilir, cavablarda
  hazır `url` qaytarılır.

---

## 1. Team Requests — «Komanda tap» (1x1 / 2x2 / 3x3 rəqib axtarışı)

Player Request-dən fərqi: burada istifadəçi **öz komandasına oyunçu yox,
qarşı komanda axtarır**. Bookinq tələb olunmur — vaxt/məkan sərbəst mətndir.

### 1.1 Model — `TeamRequest`

| Sahə | Tip | Qeyd |
|---|---|---|
| `id` | string | server yaradır |
| `organizer` | `{ id, name, avatarUrl? }` | tokendən |
| `title` | string, 1–120 simvol | **məcburi** |
| `sport` | enum (mövcud sports kataloqu) | **məcburi** |
| `teamSize` | enum: `"1x1"` \| `"2x2"` \| `"3x3"` | **məcburi** |
| `time` | string `"HH:mm"` | **məcburi** — istənilən oyun saatı |
| `location` | string, 1–200 | **məcburi** — sərbəst mətn (venue əlaqəsi Faza 2) |
| `photoMediaId` → `photoUrl` | string? | sorğuda mediaId, cavabda url |
| `availability` | string[] | boş ola bilər; dəyərlər: `"06–09","09–12","12–15","15–18","18–21","21–00"` |
| `description` | string?, ≤1000 | |
| `contact` | string?, ≤50 | telefon/istifadəçi adı |
| `allowChat` | boolean, default `true` | `true` olduqda cavab verən istifadəçi ilə conversation açıla bilər |
| `status` | enum: `open` \| `matched` \| `closed` | default `open` |
| `createdAt` | ISO | |

### 1.2 Endpoint-lər

| Metod | Yol | Təsvir |
|---|---|---|
| `GET` | `/team-requests` | Siyahı. Query: `sport?`, `teamSize?`, `status?` (default `open`), `page`, `pageSize`. Sıralama: `createdAt desc` |
| `POST` | `/team-requests` | Yaratma (yuxarıdakı sahələr). 201 + tam obyekt |
| `GET` | `/team-requests/:id` | Detal |
| `PATCH` | `/team-requests/:id` | Yalnız organizer: `status` dəyişmək (`matched`/`closed`), sahələri redaktə |
| `DELETE` | `/team-requests/:id` | Yalnız organizer |

**Klient hazırda çağırır:** `GET /team-requests?sport=`, `POST /team-requests`,
`GET /team-requests/:id`. Qeyd: klient hələlik `photoUri` (lokal fayl yolu)
göndərir — backend hazır olanda mobil tərəf media axınına keçəcək
(`photoMediaId`).

**Biznes qaydaları:**
- İstifadəçinin eyni anda maksimum 5 `open` team-request-i ola bilər.
- `open` elanlar 14 gündən sonra avtomatik `closed` (cron).
- Şəkil moderasiyası (NSFW filter) media pipeline-da.

---

## 2. Inbox / Conversations

Header-lərdəki mesaj ikonu Inbox ekranını açır. Kontraktda `/conversations`
artıq var — aşağıdakılar **dəqiqləşdirmə/tamamlamadır**.

### 2.1 `GET /conversations`

Cavab (klientin gözlədiyi minimum):

```json
{
  "items": [
    {
      "id": "cv1",
      "title": "FC Thunder",
      "participants": [{ "id": "u2", "name": "FC Thunder", "avatarUrl": null }],
      "lastMessage": {
        "id": "m1", "senderId": "u2", "senderName": "FC Thunder",
        "body": "Hey! Are you in for Friday 19:00?",
        "createdAt": "2026-07-15T10:00:00Z", "mine": false
      },
      "unreadCount": 1,
      "updatedAt": "2026-07-15T10:00:00Z"
    }
  ]
}
```

- Sıralama: `updatedAt desc`.
- `unreadCount` — cari istifadəçi üçün oxunmamış mesaj sayı.
- `lastMessage.mine` — göndərən cari istifadəçidirsə `true`.

### 2.2 Əlavə endpoint-lər

| Metod | Yol | Təsvir |
|---|---|---|
| `GET` | `/conversations/:id/messages` | Cursor səhifələmə (`before?`, `limit`), `createdAt desc` |
| `POST` | `/conversations/:id/messages` | `{ body: string ≤2000 }` |
| `POST` | `/conversations/:id/read` | Bütün mesajları oxunmuş işarələ → `unreadCount=0` |
| `POST` | `/conversations` | `{ participantId }` və ya `{ teamRequestId }` / `{ playerRequestId }` — mövcud dialoq varsa onu qaytar (idempotent) |

- `allowChat=false` olan elan üzərindən conversation açmaq → `403 CHAT_DISABLED`.
- Real-time (WebSocket/push) — **Faza 2**; hələlik klient polling/refetch edir.

---

## 3. Community Stories (Instagram-stil)

Hazırda klientdə tam mock-dur (`STORIES` massivi) — inteqrasiya üçün:

### 3.1 Modellər

**Story (müəllif üzrə qrup):**

```json
{
  "id": "s1",
  "author": { "id": "u2", "type": "user|venue", "name": "FC Thunder", "avatarUrl": "..." },
  "items": [
    { "id": "s1a", "imageUrl": "...", "postedAt": "2026-07-15T18:00:00Z", "expiresAt": "2026-07-16T18:00:00Z" }
  ],
  "viewed": false
}
```

- `viewed` — cari istifadəçi **bütün** item-lərə baxıbsa `true`.

### 3.2 Endpoint-lər

| Metod | Yol | Təsvir |
|---|---|---|
| `GET` | `/community/stories` | Aktiv (bitməmiş) story-lər. Sıralama: baxılmamışlar əvvəl, sonra `postedAt desc` |
| `POST` | `/stories` | `{ mediaId }` → yeni item (istifadəçinin aktiv story-sinə əlavə olunur). Limit: 10 aktiv item/istifadəçi |
| `POST` | `/stories/items/:itemId/views` | Baxış qeydə al (idempotent) |
| `DELETE` | `/stories/items/:itemId` | Yalnız müəllif |

**Qaydalar:**
- Hər item **24 saat** sonra bitir (`expiresAt`); bitmişlər siyahıya düşmür.
- Yalnız şəkil (Faza 1); video — Faza 2.
- Media moderasiya pipeline-dan keçir.
- Klient item müddətini `postedAt`-dan göstərir (viewer-də "3h" formatı).

---

## 4. Qupi AI

### 4.1 Kalori skaneri — `POST /ai/meal-scans`

Klient axını: şəkil çək/seç → yüklə → analiz → nəticə kartı.

**Sorğu:** `{ "mediaId": "..." }`
**Cavab (sinxron, hədəf ≤5 s):**

```json
{
  "id": "scan1",
  "imageUrl": "...",
  "name": "Grilled Chicken & Rice",
  "kcal": 520,
  "protein": 42, "carbs": 55, "fat": 12,
  "confidence": 0.91,
  "createdAt": "..."
}
```

- 5 s-ə sığmırsa: `202 { "id": ..., "status": "processing" }` +
  `GET /ai/meal-scans/:id` polling (klient hər iki variantı dəstəkləyəcək).
- Şəkildə yemək tapılmadıqda: `422 MEAL_NOT_DETECTED` (klient "yenidən çək" göstərir).
- **Tarixçə:** `GET /ai/meal-scans?page=` — günlük kalori izləmə (Faza 2 UI).
- **Kvota:** 10 skan/gün/istifadəçi (config-lə idarə olunan), aşımda `429 QUOTA_EXCEEDED`.
- Realizasiya backend-in seçimidir (vision LLM və ya hazır nutrition API);
  klient yalnız yuxarıdakı şəkli gözləyir. `confidence` 0–1.

### 4.2 Bədən göstəriciləri (BMI) — `/users/me/body-metrics`

BMI hesablanması klientdə qalır (lokal). Backend yalnız **saxlama/tarixçə**
üçün lazımdır ki, tərəqqi qrafiki mümkün olsun (Faza 2 UI):

| Metod | Yol | Body / Cavab |
|---|---|---|
| `PUT` | `/users/me/body-metrics` | `{ "heightCm": 175, "weightKg": 72 }` → cari qeyd |
| `GET` | `/users/me/body-metrics/history` | `[{ heightCm, weightKg, bmi, recordedAt }]`, `recordedAt desc` |

- Validasiya: `heightCm` 100–250, `weightKg` 25–300.
- `bmi` server tərəfdə də hesablanıb saxlanılır (hesabat üçün).
- Gündə bir qeyd — eyni gündə yenisi əvvəlkini əvəz edir.

### 4.3 Məşq məsləhətçisi — `GET /ai/coach-plans`

Hazırda kontent klientdə statikdir — backend-ə keçəndə idarə olunan olmalıdır
(CMS-vari cədvəl və ya LLM-generasiya, backend seçimi).

**Sorğu:** `GET /ai/coach-plans?sport=football&level=beginner`
**Cavab:**

```json
{
  "sport": "football",
  "level": "beginner",
  "focus": "First touch, short passing and repeat sprints.",
  "warmup": ["5 min light jog", "..."],
  "drills": ["Wall passes — 3×20 each foot", "..."],
  "weekly": "3 skill sessions + 1 small-sided game...",
  "levelTip": "Keep intensity low enough..."
}
```

- `sport` — mövcud sports kataloqu açarları; `level` — `beginner|intermediate|advanced`.
- Cavab cache-lənə bilər (`Cache-Control`, məzmun nadir dəyişir).
- Naməlum kombinasiya → generic plan qaytarılsın (404 YOX).

---

## 5. İstifadəçi seçimləri — tema (aşağı prioritet)

Dark/light mode klientdə lokal saxlanılır (secure-store). Cihazlar arası
sinxron istənərsə: mövcud `PATCH /users/me/preferences/...` ailəsinə
`{ "theme": "light" | "dark" }` sahəsi əlavə olunsun. Məcburi deyil.

---

## 6. Qeyri-funksional tələblər

- **Auth:** bütün endpoint-lər token tələb edir (kalori skan daxil).
- **Rate limit:** AI endpoint-ləri üçün ayrıca (kvotadan əlavə) IP/user limiti.
- **Şəkil limitləri:** ≤10 MB, jpeg/png/webp; server 1280px-ə resize edə bilər.
- **Moderasiya:** story və team-request şəkilləri NSFW filtrdən keçməlidir.
- **Silinmə:** istifadəçi silinəndə (`DELETE /me`) team-request-lər, story-lər,
  scan tarixçəsi və body-metrics kaskadla silinir; mesajlar anonimləşdirilir.
- **Saat qurşağı:** `time`/`availability` istifadəçinin lokal vaxtı kimi
  şərh olunur (Faza 1-də TZ saxlanmır — sadəlik üçün).

## 7. Fazalar / prioritet

| Prioritet | İş | Səbəb |
|---|---|---|
| **P0** | Team Requests CRUD | Ekran hazırdır, mock-da işləyir |
| **P0** | Conversations: unread/lastMessage/read | Inbox hazırdır |
| **P1** | Stories GET + views | UI hazırdır, yaratma UI-sız da dəyərlidir (venue/admin kontenti) |
| **P1** | `/ai/meal-scans` | Ən görünən AI funksiyası |
| **P2** | Coach plans, body-metrics, stories POST, chat real-time, tema sinxronu | UI mövcuddur, mock/lokal kifayət edir |
