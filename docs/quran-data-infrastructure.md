# Quran data infrastructure (Wird)

## Scope
- Private Quran metadata/text/timestamps in Neon Postgres (`wird` schema).
- Server-side Quran Foundation API integration (OAuth2 client credentials).
- Server-side Next.js Route Handlers for the app.
- Protected scheduled sync endpoint (Vercel Cron shape).
- No Quran data in `public/`, no Quran datasets committed, no MP3 hosting/mirroring.

## Data source (official)
- Base API: `https://apis.quran.foundation/content/api/v4`
- OAuth token: `https://oauth2.quran.foundation/oauth2/token`
- Content Sync: `/resources/sync` + `/resources/snapshots/{group}/{id}` (canonical for offline-capable resources)
- Chapter reciter catalog: `/resources/chapter_reciters` (chapter-reciter IDs, **not** ayah-recitation IDs)

## Storage
- Neon Postgres, private, server-only `DATABASE_URL`.
- Schema/migrations: `db/migrations/001_init.sql`.
- Canonical Quran text/structure: `quran_core:1` snapshot (chapters/verses/juz/hizb/rub). Word rows are not stored for MVP.

## Supported reciters (initial MVP)
Resolved at sync time by name hints (Murattal preferred):
1. Abdulbaset AbdulSamad (عبدالباسط عبدالصمد)
2. Abdullah Ali Jabir (عبدالله علي جابر)
3. Mohamed Siddiq al-Minshawi (محمد صديق المنشاوي)
4. Mahmoud Khalil Al-Husary (محمود خليل الحصري)
5. Yasser Ad Dussary (ياسر الدوسري)

Actual production IDs/availability/timestamps are recorded during sync; missing chapters are not fabricated.

## API routes (server-only)
- `GET /api/reciters` — supported reciters.
- `GET /api/chapters` — all surahs; `?reciterId=` filters to available surahs for reciter.
- `GET /api/recitations?reciterId=&chapterId=&from=&to=` — official audio URL + timing metadata; optional verse-range clip metadata.
- `GET /api/quran/verses?chapterId=&from=&to=` — original Uthmani verse text + metadata for range.
- `GET /api/cron/sync-quran` — protected sync (Bearer `CRON_SECRET`). `?force=1` forces run.
- `GET /api/admin/sync-status` — protected freshness/status.

## Sync behavior
- Uses Content Sync snapshot for `quran_core:1` (idempotent upserts).
- Resolves supported chapter reciters from catalog, stores availability/audio URL/timestamps per chapter.
- Records sync state in `wird.quran_sync_state` and per-resource state in `wird.resource_sync_state`.
- Lock prevents overlapping runs.
- On failure, previous valid data remains (upserts; no destructive replace before validation).
- Freshness check: stale when last success > 7 days (`QURAN_SYNC_MAX_AGE_DAYS`).

## Vercel Cron note
`vercel.json` schedules `/api/cron/sync-quran` daily at 03:00 UTC. Vercel Hobby cron precision/timing is limited (hourly window) and Hobby allows daily jobs; daily is acceptable for 7-day freshness. For strict production SLA, use an external scheduler hitting the same protected endpoint (or Vercel Pro). The endpoint is safe to retry and idempotent.

## Compliance notes
- Quran text is stored/served unmodified.
- No `public/` Quran data; no committed datasets.
- Audio is referenced via official `audio_url` only (no MP3 hosting/mirroring).
- API responses are app-facing; no credentials/tokens exposed.
- Add visible Quran Foundation attribution in app UI (separately from this infra task).
