import { getSql } from "@/lib/db";
import { qfFetch } from "./client";
import { SUPPORTED_RECITERS, type SupportedReciterDef } from "@/lib/quran/supported-reciters";

type SyncResult = {
  ok: boolean;
  mode: "bootstrap" | "incremental" | "reciters-only";
  chapters?: number;
  verses?: number;
  recitersResolved?: Array<{
    key: string;
    chapterReciterId: number | null;
    name: string | null;
    chaptersAvailable: number;
    chaptersExpected?: number;
    chaptersWithTimestamps?: number;
    chaptersWithWordSegments?: number;
    segmentsStored?: number;
    skippedComplete?: number;
    failedChapters?: number[];
  }>;
  warnings: string[];
  errors: string[];
};

type QfChapter = {
  id: number;
  chapter_number?: number;
  name_arabic?: string;
  name_simple?: string;
  name_complex?: string;
  translated_name?: { name?: string; language_name?: string } | null;
  verses_count?: number;
  revelation_place?: string;
  revelation_order?: number | null;
  pages?: number[] | null;
  bismillah_pre?: boolean;
};

type QfVerse = {
  id: number;
  chapter_id?: number;
  verse_number: number;
  verse_index?: number;
  verse_key: string;
  text_uthmani: string;
  text_qpc_hafs?: string | null;
  juz_number?: number;
  hizb_number?: number;
  rub_el_hizb_number?: number;
  page_number?: number;
};

type QfBoundary = {
  id?: number;
  juz_number?: number;
  hizb_number?: number;
  rub_el_hizb_number?: number;
  first_verse_id?: number | null;
  last_verse_id?: number | null;
  verses_count?: number | null;
  verse_mapping?: unknown;
};

type QuranCoreRecord =
  | ({ record_type: "chapter" } & QfChapter)
  | ({ record_type: "verse" } & QfVerse)
  | ({ record_type: "juz" } & QfBoundary)
  | ({ record_type: "hizb" } & QfBoundary)
  | ({ record_type: "rub_el_hizb" } & QfBoundary)
  | { record_type: "word"; [k: string]: unknown };

type SnapshotResponse = {
  resource_group: string;
  resource_id: string | number | null;
  sync_sequence?: number;
  sync_until_sequence?: number;
  records: QuranCoreRecord[];
};

export type ChapterReciter = {
  id: number;
  name?: string;
  reciter_id?: number;
  relative_path?: string | null;
  format?: string | null;
  files_size?: number | null;
  approved?: boolean;
  qirat?: { name?: string; language_name?: string } | null;
  style?: { name?: string; language_name?: string } | null;
  translated_name?: { name?: string; language_name?: string } | null;
};

type ChapterRecitersResponse = { reciters?: ChapterReciter[] };

type ChapterAudioFile = {
  id?: number;
  chapter_id: number;
  audio_url: string;
  file_size?: number;
  format?: string;
  duration?: number; // ms (endpoint)
  audio_recitation_id?: number;
};

type AudioSegment = {
  verse_key?: string;
  verse_number?: number;
  timestamp_from?: number;
  timestamp_to?: number;
  duration?: number; // legacy seconds
  duration_ms?: number;
  segments?: unknown;
  verse_id?: number;
  id?: number;
  chapter_audio_file_id?: number;
};

type ChapterAudioResponse = { audio_file?: ChapterAudioFile & { timestamps?: AudioSegment[] } };
export function asInt(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : null;
}

function norm(s: string | undefined | null): string {
  return (s ?? "").toLowerCase().normalize("NFKC").replace(/[\u064B-\u065F\u0670]/g, "").replace(/\s+/g, " ").trim();
}

export function matchesReciter(def: SupportedReciterDef, r: ChapterReciter): boolean {
  const hay = [r.name, r.translated_name?.name, r.qirat?.name].map(norm).join(" | ");
  return def.nameHints.some((h) => hay.includes(norm(h)));
}

export function pickBestMatch(def: SupportedReciterDef, candidates: ChapterReciter[]): ChapterReciter | null {
  if (candidates.length === 0) return null;
  const scored = candidates.map((c) => {
    const style = norm(c.style?.name);
    let score = 0;
    if (def.preferMurattal) {
      if (style.includes("murattal")) score += 100;
      if (style.includes("muallim")) score -= 20; // teaching style, not default
      if (style.includes("mujawwad")) score -= 10;
    }
    if (c.approved) score += 5;
    // prefer exact-ish shorter name match
    if (norm(c.name) === norm(def.nameEnglish) || norm(c.name) === norm(def.nameArabic)) score += 20;
    return { c, score };
  });
  scored.sort((a, b) => b.score - a.score || a.c.id - b.c.id);
  return scored[0].c;
}

async function acquireSyncLock(): Promise<boolean> {
  const sql = getSql();
  const rows = await sql`
    UPDATE wird.quran_sync_state
    SET is_running = true, status = 'running', last_attempt_at = now(), updated_at = now(), last_error = NULL
    WHERE id = 1 AND is_running = false
    RETURNING id
  `;
  return rows.length > 0;
}

async function releaseSyncLock(ok: boolean, error: string | null, details: Record<string, unknown>) {
  const sql = getSql();
  if (ok) {
    await sql`
      UPDATE wird.quran_sync_state
      SET is_running = false, status = 'ok', last_success_at = now(), last_error = NULL, last_error_at = NULL,
          details = ${JSON.stringify(details)}::jsonb, updated_at = now()
      WHERE id = 1
    `;
  } else {
    await sql`
      UPDATE wird.quran_sync_state
      SET is_running = false, status = 'error', last_error = ${error}, last_error_at = now(),
          details = ${JSON.stringify(details)}::jsonb, updated_at = now()
      WHERE id = 1
    `;
  }
}

async function upsertChapters(chapters: QfChapter[], sourceSequence: number | null) {
  const sql = getSql();
  for (const c of chapters) {
    const chapterNumber = c.chapter_number ?? c.id;
    const nameArabic = c.name_arabic ?? c.name_simple ?? `Surah ${chapterNumber}`;
    const nameSimple = c.name_simple ?? c.name_complex ?? `Surah ${chapterNumber}`;
    await sql`
      INSERT INTO wird.chapters (id, chapter_number, name_arabic, name_simple, name_complex, translated_name_en, verses_count, revelation_place, revelation_order, pages, bismillah_pre, source_sequence, updated_at)
      VALUES (${c.id}, ${chapterNumber}, ${nameArabic}, ${nameSimple}, ${c.name_complex ?? null}, ${c.translated_name?.name ?? null}, ${c.verses_count ?? 0}, ${c.revelation_place ?? null}, ${c.revelation_order ?? null}, ${c.pages ? JSON.stringify(c.pages) : null}::jsonb, ${c.bismillah_pre ?? true}, ${sourceSequence}, now())
      ON CONFLICT (id) DO UPDATE SET
        chapter_number = EXCLUDED.chapter_number,
        name_arabic = EXCLUDED.name_arabic,
        name_simple = EXCLUDED.name_simple,
        name_complex = EXCLUDED.name_complex,
        translated_name_en = EXCLUDED.translated_name_en,
        verses_count = EXCLUDED.verses_count,
        revelation_place = EXCLUDED.revelation_place,
        revelation_order = EXCLUDED.revelation_order,
        pages = EXCLUDED.pages,
        bismillah_pre = EXCLUDED.bismillah_pre,
        source_sequence = EXCLUDED.source_sequence,
        updated_at = now()
    `;
  }
}

async function upsertVerses(verses: QfVerse[], sourceSequence: number | null) {
  const sql = getSql();
  const chunkSize = 100;
  for (let i = 0; i < verses.length; i += chunkSize) {
    const chunk = verses.slice(i, i + chunkSize);
    const values: unknown[] = [];
    const rowsSql: string[] = [];
    let p = 1;
    for (const v of chunk) {
      const chapterId = v.chapter_id ?? Number(String(v.verse_key).split(":")[0]);
      rowsSql.push(`($${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},$${p++},now())`);
      values.push(
        v.id, chapterId, v.verse_number, v.verse_index ?? null, v.verse_key, v.text_uthmani, v.text_qpc_hafs ?? null,
        v.juz_number ?? null, v.hizb_number ?? null, v.rub_el_hizb_number ?? null, v.page_number ?? null, sourceSequence,
      );
    }
    const q = `
      INSERT INTO wird.verses (id, chapter_id, verse_number, verse_index, verse_key, text_uthmani, text_qpc_hafs, juz_number, hizb_number, rub_el_hizb_number, page_number, source_sequence, updated_at)
      VALUES ${rowsSql.join(",")}
      ON CONFLICT (id) DO UPDATE SET
        chapter_id = EXCLUDED.chapter_id,
        verse_number = EXCLUDED.verse_number,
        verse_index = EXCLUDED.verse_index,
        verse_key = EXCLUDED.verse_key,
        text_uthmani = EXCLUDED.text_uthmani,
        text_qpc_hafs = EXCLUDED.text_qpc_hafs,
        juz_number = EXCLUDED.juz_number,
        hizb_number = EXCLUDED.hizb_number,
        rub_el_hizb_number = EXCLUDED.rub_el_hizb_number,
        page_number = EXCLUDED.page_number,
        source_sequence = EXCLUDED.source_sequence,
        updated_at = now()
    `;
    await sql.query(q, values);
  }
}

async function upsertBoundaries(type: "juz" | "hizb" | "rub_el_hizb", rows: QfBoundary[], sourceSequence: number | null) {
  const sql = getSql();
  for (const r of rows) {
    const num = type === "juz" ? r.juz_number : type === "hizb" ? r.hizb_number : r.rub_el_hizb_number;
    if (typeof num !== "number") continue;
    const table = type === "juz" ? "juz_boundaries" : type === "hizb" ? "hizb_boundaries" : "rub_el_hizb_boundaries";
    const col = type === "juz" ? "juz_number" : type === "hizb" ? "hizb_number" : "rub_el_hizb_number";
    // dynamic table/col not supported by tagged template; use explicit branches
    if (type === "juz") {
      await sql`INSERT INTO wird.juz_boundaries (juz_number, first_verse_id, last_verse_id, verses_count, verse_mapping, source_sequence, updated_at)
        VALUES (${num}, ${r.first_verse_id ?? null}, ${r.last_verse_id ?? null}, ${r.verses_count ?? null}, ${r.verse_mapping ? JSON.stringify(r.verse_mapping) : null}::jsonb, ${sourceSequence}, now())
        ON CONFLICT (juz_number) DO UPDATE SET first_verse_id=EXCLUDED.first_verse_id,last_verse_id=EXCLUDED.last_verse_id,verses_count=EXCLUDED.verses_count,verse_mapping=EXCLUDED.verse_mapping,source_sequence=EXCLUDED.source_sequence,updated_at=now()`;
    } else if (type === "hizb") {
      await sql`INSERT INTO wird.hizb_boundaries (hizb_number, first_verse_id, last_verse_id, verses_count, verse_mapping, source_sequence, updated_at)
        VALUES (${num}, ${r.first_verse_id ?? null}, ${r.last_verse_id ?? null}, ${r.verses_count ?? null}, ${r.verse_mapping ? JSON.stringify(r.verse_mapping) : null}::jsonb, ${sourceSequence}, now())
        ON CONFLICT (hizb_number) DO UPDATE SET first_verse_id=EXCLUDED.first_verse_id,last_verse_id=EXCLUDED.last_verse_id,verses_count=EXCLUDED.verses_count,verse_mapping=EXCLUDED.verse_mapping,source_sequence=EXCLUDED.source_sequence,updated_at=now()`;
    } else {
      await sql`INSERT INTO wird.rub_el_hizb_boundaries (rub_el_hizb_number, first_verse_id, last_verse_id, verses_count, verse_mapping, source_sequence, updated_at)
        VALUES (${num}, ${r.first_verse_id ?? null}, ${r.last_verse_id ?? null}, ${r.verses_count ?? null}, ${r.verse_mapping ? JSON.stringify(r.verse_mapping) : null}::jsonb, ${sourceSequence}, now())
        ON CONFLICT (rub_el_hizb_number) DO UPDATE SET first_verse_id=EXCLUDED.first_verse_id,last_verse_id=EXCLUDED.last_verse_id,verses_count=EXCLUDED.verses_count,verse_mapping=EXCLUDED.verse_mapping,source_sequence=EXCLUDED.source_sequence,updated_at=now()`;
    }
    void table; void col;
  }
}

async function syncQuranCore(result: SyncResult) {
  const sql = getSql();
  // Full snapshot (bootstrap/replace). quran_core is singleton id 1.
  const snapshot = await qfFetch<SnapshotResponse>("/resources/snapshots/quran_core/1");
  if (snapshot.status !== 200 || !snapshot.data || !Array.isArray(snapshot.data.records)) {
    throw new Error("quran_core snapshot response missing records");
  }
  const records = snapshot.data.records;
  const chapters: QfChapter[] = [];
  const verses: QfVerse[] = [];
  const juz: QfBoundary[] = [];
  const hizb: QfBoundary[] = [];
  const rub: QfBoundary[] = [];

  for (const r of records) {
    switch (r.record_type) {
      case "chapter": chapters.push(r); break;
      case "verse": verses.push(r); break;
      case "juz": juz.push(r); break;
      case "hizb": hizb.push(r); break;
      case "rub_el_hizb": rub.push(r); break;
      case "word": break; // stored text lives on verses; skip 83k word rows for MVP
      default: break;
    }
  }

  // Basic validation before replacing data
  if (chapters.length !== 114) result.warnings.push(`quran_core chapters count is ${chapters.length} (expected 114)`);
  if (verses.length !== 6236) result.warnings.push(`quran_core verses count is ${verses.length} (expected 6236)`);
  if (chapters.length === 0 || verses.length === 0) throw new Error("quran_core snapshot validation failed: missing chapters/verses");

  // Replace in transaction-like sequence (Neon HTTP is stateless; use explicit BEGIN/COMMIT via transaction call is not available here).
  // We upsert (idempotent) and do not delete missing rows unless full set validated; upsert keeps previous valid rows if partial.
  const seq = snapshot.data.sync_sequence ?? null;
  await upsertChapters(chapters, seq);
  await upsertVerses(verses, seq);
  await upsertBoundaries("juz", juz, seq);
  await upsertBoundaries("hizb", hizb, seq);
  await upsertBoundaries("rub_el_hizb", rub, seq);

  await sql`
    UPDATE wird.quran_sync_state
    SET quran_core_last_sequence = ${seq}, quran_core_last_sync_until = ${snapshot.data.sync_until_sequence ?? null}, updated_at = now()
    WHERE id = 1
  `;
  await sql`
    INSERT INTO wird.resource_sync_state (resource_group, resource_id, last_sync_at, last_success_at, last_sync_until_sequence, details, updated_at)
    VALUES ('quran_core', '1', now(), now(), ${snapshot.data.sync_until_sequence ?? null}, ${JSON.stringify({ chapters: chapters.length, verses: verses.length })}::jsonb, now())
    ON CONFLICT (resource_group, resource_id) DO UPDATE SET
      last_sync_at = now(), last_success_at = now(), last_sync_until_sequence = EXCLUDED.last_sync_until_sequence,
      details = EXCLUDED.details, updated_at = now(), last_error = NULL, last_error_at = NULL
  `;

  result.chapters = chapters.length;
  result.verses = verses.length;
}

async function resolveSupportedReciters(result: SyncResult): Promise<Array<{ def: SupportedReciterDef; reciter: ChapterReciter }>> {
  const sql = getSql();
  const catalog = await qfFetch<ChapterRecitersResponse>("/resources/chapter_reciters");
  const reciters = catalog.data?.reciters ?? [];
  if (!Array.isArray(reciters) || reciters.length === 0) {
    throw new Error("No chapter reciters returned from /resources/chapter_reciters");
  }

  const resolved: Array<{ def: SupportedReciterDef; reciter: ChapterReciter }> = [];
  const unresolved: string[] = [];

  // Mark all unsupported first only after we resolve (avoid wiping support on partial failure).
  for (const def of SUPPORTED_RECITERS) {
    const candidates = reciters.filter((r) => matchesReciter(def, r));
    const picked = pickBestMatch(def, candidates);
    if (!picked) {
      unresolved.push(`${def.key} (${def.nameEnglish})`);
      continue;
    }
    resolved.push({ def, reciter: picked });
    await sql`
      INSERT INTO wird.reciters (chapter_reciter_id, reciter_person_id, name_arabic, name_english, qirat_name_arabic, qirat_name_english, style_name, relative_path, format, files_size, approved, is_supported, supported_rank, source_payload, updated_at)
      VALUES (${picked.id}, ${picked.reciter_id ?? null}, ${def.nameArabic}, ${picked.translated_name?.name ?? picked.name ?? def.nameEnglish}, ${picked.qirat?.name ?? null}, ${picked.qirat?.name ?? null}, ${picked.style?.name ?? null}, ${picked.relative_path ?? null}, ${picked.format ?? null}, ${picked.files_size ?? null}, ${picked.approved ?? null}, false, ${def.rank}, ${JSON.stringify(picked)}::jsonb, now())
      ON CONFLICT (chapter_reciter_id) DO UPDATE SET
        reciter_person_id = EXCLUDED.reciter_person_id,
        name_arabic = EXCLUDED.name_arabic,
        name_english = EXCLUDED.name_english,
        qirat_name_arabic = EXCLUDED.qirat_name_arabic,
        qirat_name_english = EXCLUDED.qirat_name_english,
        style_name = EXCLUDED.style_name,
        relative_path = EXCLUDED.relative_path,
        format = EXCLUDED.format,
        files_size = EXCLUDED.files_size,
        approved = EXCLUDED.approved,
        supported_rank = EXCLUDED.supported_rank,
        source_payload = EXCLUDED.source_payload,
        updated_at = now()
    `;
  }

  // Ensure only configured reciters are marked supported
  const supportedIds = resolved.map((r) => r.reciter.id);
  if (supportedIds.length > 0) {
    await sql`UPDATE wird.reciters SET is_supported = false, supported_rank = NULL, updated_at = now() WHERE is_supported = true AND NOT (chapter_reciter_id = ANY(${supportedIds}))`;
  }

  if (unresolved.length > 0) {
    result.warnings.push(`Unresolved supported reciters: ${unresolved.join(", ")}`);
  }
  result.recitersResolved = SUPPORTED_RECITERS.map((def) => {
    const found = resolved.find((r) => r.def.key === def.key);
    return { key: def.key, chapterReciterId: found?.reciter.id ?? null, name: found?.reciter.translated_name?.name ?? found?.reciter.name ?? null, chaptersAvailable: 0 };
  });
  return resolved;
}

type ChapterSyncStats = {
  chapters: number;
  withTimestamps: number;
  withWordSegments: number;
  segmentsStored: number;
  skippedComplete: number;
  failedChapters: number[];
};

export function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeWordSegments(raw: unknown): unknown[] | null {
  if (!Array.isArray(raw)) return null;
  const out: unknown[] = [];
  for (const s of raw) {
    if (Array.isArray(s)) {
      // expected [wordIndex, fromMs, toMs]
      if (s.length >= 3 && s.slice(0, 3).every((n) => typeof n === "number" && Number.isFinite(n))) {
        const [w, from, to] = s as number[];
        if (to < from) return null;
        out.push([Math.trunc(w), Math.trunc(from), Math.trunc(to)]);
      } else {
        return null;
      }
      continue;
    }
    if (s && typeof s === "object") {
      const o = s as Record<string, unknown>;
      const word = o.word ?? o.word_index ?? o[0];
      const from = o.from ?? o.from_ms ?? o.timestamp_from ?? o.start ?? o[1];
      const to = o.to ?? o.to_ms ?? o.timestamp_to ?? o.end ?? o[2];
      if ([word, from, to].every((n) => typeof n === "number" && Number.isFinite(n as number))) {
        const wn = Math.trunc(word as number);
        const fn = Math.trunc(from as number);
        const tn = Math.trunc(to as number);
        if (tn < fn) return null;
        out.push([wn, fn, tn]);
        continue;
      }
      return null;
    }
    return null;
  }
  return out;
}

type VerseSeg = {
  verseNumber: number;
  verseKey: string | null;
  fromMs: number;
  toMs: number;
  durationMs: number | null;
  segmentsJson: string | null;
  hasWordSegments: boolean;
};
export function normalizeVerseSegments(rawSegments: unknown): { verses: VerseSeg[]; timestampError: string | null } {
  const result: { verses: VerseSeg[]; timestampError: string | null } = { verses: [], timestampError: null };
  if (!Array.isArray(rawSegments)) {
    result.timestampError = "segments_missing_or_invalid";
    return result;
  }
  for (const raw of rawSegments) {
    if (!raw || typeof raw !== "object") {
      result.timestampError = "segment_row_invalid";
      return result;
    }
    const s = raw as Record<string, unknown>;
    const verseKey = typeof s.verse_key === "string" ? s.verse_key : null;
    const verseNumber = asInt(s.verse_number) ?? (verseKey ? Number(String(verseKey).split(":")[1]) : null);
    const fromMs = asInt(s.timestamp_from);
    const toMs = asInt(s.timestamp_to);
    // Timestamps are hard-validated: never store inverted/negative/missing timing.
    if (verseNumber == null || !Number.isFinite(verseNumber) || verseNumber <= 0) {
      result.timestampError = "segment_verse_number_invalid";
      return result;
    }
    if (fromMs == null || toMs == null) {
      result.timestampError = "segment_timestamp_missing";
      return result;
    }
    if (fromMs < 0 || toMs < 0 || toMs < fromMs) {
      result.timestampError = "segment_timestamp_order_invalid";
      return result;
    }
    const rawDuration = asInt(s.duration_ms) ?? (typeof s.duration === "number" && Number.isFinite(s.duration) ? Math.round(s.duration * 1000) : null);
    const durationMs = rawDuration != null && rawDuration >= 0 ? rawDuration : (toMs - fromMs);
    if (durationMs < 0) {
      result.timestampError = "segment_duration_invalid";
      return result;
    }
    // Word segments are soft-validated: a malformed word segment does not discard the verse timestamp.
    let segmentsJson: string | null = null;
    let hasWordSegments = false;
    if (s.segments != null) {
      const normalized = normalizeWordSegments(s.segments);
      if (normalized !== null && normalized.length > 0) {
        hasWordSegments = true;
        segmentsJson = JSON.stringify(normalized);
      }
    }
    result.verses.push({ verseNumber, verseKey, fromMs, toMs, durationMs, segmentsJson, hasWordSegments });
  }
  return result;
}

async function getExistingCompleteChapterIds(reciterId: number): Promise<Set<number>> {
  const sql = getSql();
  // "Complete" means audio row exists with URL and timestamps+segments rows present and consistent enough for resume.
  const rows = await sql`
    SELECT a.chapter_id
    FROM wird.reciter_chapter_audio a
    JOIN wird.chapters c ON c.id = a.chapter_id
    WHERE a.chapter_reciter_id = ${reciterId}
      AND a.audio_url IS NOT NULL AND btrim(a.audio_url) <> ''
      AND a.has_timestamps = true
      AND a.segment_count = c.verses_count
      AND (SELECT count(*) FROM wird.reciter_chapter_segments s
           WHERE s.chapter_reciter_id = a.chapter_reciter_id AND s.chapter_id = a.chapter_id) = c.verses_count
  ` as Array<{ chapter_id: number }>;
  return new Set(rows.map((r) => Number(r.chapter_id)));
}

async function mapWithConcurrency<T, R>(items: T[], concurrency: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  }));
  return results;
}

async function upsertChapterAudioAndSegments(args: {
  reciterId: number;
  chapterId: number;
  audioUrl: string;
  format: string | null;
  fileSize: number | null;
  durationMs: number | null;
  sourceRecordId: number | null;
  sourceSequence?: number | null;
  segments: Array<{ verseNumber: number; verseKey: string | null; fromMs: number; toMs: number; durationMs: number | null; segmentsJson: string | null; hasWordSegments: boolean }>;
}) {
  const { reciterId, chapterId, audioUrl, format, fileSize, durationMs, sourceRecordId, segments } = args;
  const sql = getSql();
  const hasWordSegments = segments.length > 0 && segments.every((s) => s.hasWordSegments);
  const audioQuery = sql`
    INSERT INTO wird.reciter_chapter_audio (
      chapter_reciter_id, chapter_id, audio_url, audio_format, file_size, duration_ms,
      has_timestamps, has_word_segments, segment_count, source_record_id, source_sequence, updated_at
    )
    VALUES (
      ${reciterId}, ${chapterId}, ${audioUrl}, ${format}, ${fileSize}, ${durationMs},
      ${segments.length > 0}, ${hasWordSegments}, ${segments.length}, ${sourceRecordId}, ${args.sourceSequence ?? null}, now()
    )
    ON CONFLICT (chapter_reciter_id, chapter_id) DO UPDATE SET
      audio_url = EXCLUDED.audio_url,
      audio_format = EXCLUDED.audio_format,
      file_size = EXCLUDED.file_size,
      duration_ms = EXCLUDED.duration_ms,
      has_timestamps = EXCLUDED.has_timestamps,
      has_word_segments = EXCLUDED.has_word_segments,
      segment_count = EXCLUDED.segment_count,
      source_record_id = EXCLUDED.source_record_id,
      source_sequence = COALESCE(EXCLUDED.source_sequence, wird.reciter_chapter_audio.source_sequence),
      updated_at = now()
  `;

  // Keep audio and its complete set of verse timings consistent if any write fails.
  await sql.transaction([
    audioQuery,
    sql`DELETE FROM wird.reciter_chapter_segments WHERE chapter_reciter_id = ${reciterId} AND chapter_id = ${chapterId}`,
    sql`
      INSERT INTO wird.reciter_chapter_segments (
        chapter_reciter_id, chapter_id, verse_number, verse_key,
        timestamp_from_ms, timestamp_to_ms, duration_ms, segments, source_record_id, source_sequence, updated_at
      )
      SELECT ${reciterId}, ${chapterId}, x."verseNumber", x."verseKey", x."fromMs", x."toMs",
             x."durationMs", x."segmentsJson"::jsonb, ${sourceRecordId}, ${args.sourceSequence ?? null}, now()
      FROM jsonb_to_recordset(${JSON.stringify(segments)}::jsonb) AS x(
        "verseNumber" int, "verseKey" text, "fromMs" int, "toMs" int,
        "durationMs" int, "segmentsJson" text
      )
    `,
  ]);
}

async function syncChapterRecitation(reciterId: number): Promise<ChapterSyncStats> {
  // Prefer per-chapter API probing for reliability/resumability (resumable for each reciter).
  // The snapshot endpoint can be used in future for bulk bootstrap when stable; probing is idempotent and resumable.
  return await syncChapterRecitationByProbing(reciterId);
}

async function syncChapterRecitationByProbing(reciterId: number): Promise<ChapterSyncStats> {
  const sql = getSql();
  const existing = await getExistingCompleteChapterIds(reciterId);
  const chapterRows = await sql`SELECT id, verses_count FROM wird.chapters` as Array<{ id: number; verses_count: number }>;
  const verseCounts = new Map(chapterRows.map((row) => [Number(row.id), Number(row.verses_count)]));
  const chapterIds = Array.from({ length: 114 }, (_, i) => i + 1).filter((ch) => !existing.has(ch));
  const stats: ChapterSyncStats = {
    chapters: existing.size,
    withTimestamps: existing.size,
    withWordSegments: 0, // filled from DB below
    segmentsStored: 0,
    skippedComplete: existing.size,
    failedChapters: [],
  };

  const concurrency = Math.max(1, Math.min(4, Number(process.env.QF_RECITER_SYNC_CONCURRENCY || 3) || 3));

  await mapWithConcurrency(chapterIds, concurrency, async (chapterId) => {
    try {
      const res = await qfFetch<ChapterAudioResponse>(`/chapter_recitations/${reciterId}/${chapterId}?segments=true`, {
        retries: 5,
        timeoutMs: 25_000,
      });
      const af = res.data?.audio_file;
      if (!af?.audio_url || !isValidHttpUrl(af.audio_url)) {
        throw new Error(`missing_or_invalid_audio_url chapter=${chapterId}`);
      }
      const timestampsRaw = Array.isArray(af.timestamps) ? af.timestamps : [];
      const normalized = normalizeVerseSegments(timestampsRaw);
      if (normalized.timestampError) {
        // Invalid timestamps are a hard failure: do not store partial timing.
        throw new Error(`${normalized.timestampError} chapter=${chapterId}`);
      }
      const expectedVerses = verseCounts.get(chapterId);
      if (normalized.verses.length > 0 && (!expectedVerses || normalized.verses.length !== expectedVerses ||
          normalized.verses.some((verse, index) => verse.verseNumber !== index + 1 || verse.verseKey !== `${chapterId}:${index + 1}`))) {
        throw new Error(`incomplete_verse_timestamps chapter=${chapterId}`);
      }
      if (normalized.verses.length === 0) {
        // Keep audio metadata, but do not mark as complete/timestamped.
        await sql`
          INSERT INTO wird.reciter_chapter_audio (
            chapter_reciter_id, chapter_id, audio_url, audio_format, file_size, duration_ms,
            has_timestamps, has_word_segments, segment_count, source_record_id, updated_at
          ) VALUES (
            ${reciterId}, ${chapterId}, ${af.audio_url}, ${af.format ?? null}, ${af.file_size ?? null}, ${typeof af.duration === "number" ? af.duration : null},
            false, false, 0, ${af.id ?? null}, now()
          )
          ON CONFLICT (chapter_reciter_id, chapter_id) DO UPDATE SET
            audio_url=EXCLUDED.audio_url, audio_format=EXCLUDED.audio_format, file_size=EXCLUDED.file_size, duration_ms=EXCLUDED.duration_ms,
            has_timestamps=EXCLUDED.has_timestamps, has_word_segments=EXCLUDED.has_word_segments, segment_count=EXCLUDED.segment_count,
            source_record_id=EXCLUDED.source_record_id, updated_at=now()
        `;
        await sql`DELETE FROM wird.reciter_chapter_segments WHERE chapter_reciter_id=${reciterId} AND chapter_id=${chapterId}`;
        throw new Error(`missing_timestamps chapter=${chapterId}`);
      }

      await upsertChapterAudioAndSegments({
        reciterId,
        chapterId,
        audioUrl: af.audio_url,
        format: af.format ?? null,
        fileSize: typeof af.file_size === "number" ? Math.trunc(af.file_size) : null,
        durationMs: typeof af.duration === "number" ? Math.trunc(af.duration) : null,
        sourceRecordId: asInt(af.id),
        segments: normalized.verses,
      });
    } catch {
      stats.failedChapters.push(chapterId);
    }
  });

  // Recompute authoritative stats from DB for this reciter.
  const rows = await sql`
    SELECT
      count(*)::int as chapters,
      count(*) filter (where has_timestamps)::int as with_timestamps,
      count(*) filter (where has_word_segments)::int as with_word_segments,
      coalesce(sum(segment_count),0)::int as segments_stored
    FROM wird.reciter_chapter_audio
    WHERE chapter_reciter_id = ${reciterId}
  ` as Array<{ chapters: number; with_timestamps: number; with_word_segments: number; segments_stored: number }>;
  const row = rows[0];
  stats.chapters = row?.chapters ?? 0;
  stats.withTimestamps = row?.with_timestamps ?? 0;
  stats.withWordSegments = row?.with_word_segments ?? 0;
  stats.segmentsStored = row?.segments_stored ?? 0;
  stats.failedChapters = [...new Set(stats.failedChapters)].sort((a, b) => a - b);

  await sql`
    INSERT INTO wird.resource_sync_state (resource_group, resource_id, last_sync_at, last_success_at, last_error, last_error_at, details, updated_at)
    VALUES (
      'chapter_recitations', ${String(reciterId)}, now(),
      ${stats.failedChapters.length === 0 && stats.chapters === 114 ? new Date().toISOString() : null},
      ${stats.failedChapters.length === 0 ? null : `Failed chapters: ${stats.failedChapters.slice(0, 20).join(",")}`},
      ${stats.failedChapters.length === 0 ? null : new Date().toISOString()},
      ${JSON.stringify(stats)}::jsonb, now()
    )
    ON CONFLICT (resource_group, resource_id) DO UPDATE SET
      last_sync_at = now(),
      last_success_at = CASE WHEN EXCLUDED.last_success_at IS NOT NULL THEN EXCLUDED.last_success_at ELSE wird.resource_sync_state.last_success_at END,
      last_error = EXCLUDED.last_error,
      last_error_at = EXCLUDED.last_error_at,
      details = EXCLUDED.details,
      updated_at = now()
  `;

  return stats;
}

export async function runQuranSync(opts: { mode?: "full" | "incremental" } = {}): Promise<SyncResult> {
  const result: SyncResult = { ok: false, mode: "bootstrap", warnings: [], errors: [] };
  const locked = await acquireSyncLock();
  if (!locked) {
    return { ok: false, mode: "incremental", warnings: [], errors: ["Sync already running"] };
  }

  try {
    // Quran core: use full snapshot (idempotent). Incremental via content-sync tokens can be added later; full is safe for 90k rows once/7days.
    result.mode = opts.mode === "incremental" ? "incremental" : "bootstrap";
    await syncQuranCore(result);

    const resolved = await resolveSupportedReciters(result);
    for (const item of resolved) {
      try {
        const stats = await syncChapterRecitation(item.reciter.id);
        if (stats.chapters === 114 && stats.withTimestamps === 114 && stats.failedChapters.length === 0) {
          await getSql()`UPDATE wird.reciters SET is_supported = true, updated_at = now() WHERE chapter_reciter_id = ${item.reciter.id}`;
        }
        const rr = result.recitersResolved?.find((r) => r.key === item.def.key);
        if (rr) {
          rr.chaptersAvailable = stats.chapters;
          rr.chaptersExpected = 114;
          rr.chaptersWithTimestamps = stats.withTimestamps;
          rr.chaptersWithWordSegments = stats.withWordSegments;
          rr.segmentsStored = stats.segmentsStored;
          rr.skippedComplete = stats.skippedComplete;
          rr.failedChapters = stats.failedChapters;
        }
        if (stats.chapters === 0) result.warnings.push(`No chapter audio found for ${item.def.key} (chapter_reciter_id=${item.reciter.id})`);
        if (stats.chapters > 0 && stats.chapters < 114) result.warnings.push(`${item.def.key} has ${stats.chapters}/114 chapters`);
        if (stats.failedChapters.length > 0) result.warnings.push(`${item.def.key} failed chapters: ${stats.failedChapters.slice(0, 12).join(",")}`);
      } catch (e) {
        result.errors.push(`Failed syncing reciter ${item.def.key} (${item.reciter.id}): ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // Validate minimum invariants
    const sql = getSql();
    const counts = await sql`SELECT (SELECT count(*)::int FROM wird.chapters) AS chapters, (SELECT count(*)::int FROM wird.verses) AS verses, (SELECT count(*)::int FROM wird.reciters WHERE is_supported=true) AS supported_reciters`;
    const c = counts[0] as { chapters: number; verses: number; supported_reciters: number };
    if (c.chapters !== 114 || c.verses !== 6236) {
      throw new Error(`Post-sync validation failed: chapters=${c.chapters} verses=${c.verses}`);
    }
    if (c.supported_reciters < 1) {
      result.warnings.push("No supported reciters were resolved; reciter endpoints will be empty until catalog matching is fixed.");
    }

    const incomplete = (result.recitersResolved ?? []).some((r) => (r.chaptersAvailable ?? 0) < 114 || (r.failedChapters?.length ?? 0) > 0);
    result.ok = result.errors.length === 0 && !incomplete;
    await releaseSyncLock(result.ok, result.ok ? null : (result.errors[0] ?? result.warnings[0] ?? "Sync incomplete"), {
      mode: result.mode,
      chapters: result.chapters,
      verses: result.verses,
      recitersResolved: result.recitersResolved,
      warnings: result.warnings,
      errors: result.errors,
      finishedAt: new Date().toISOString(),
    });
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    result.errors.push(msg);
    await releaseSyncLock(false, msg, { warnings: result.warnings, errors: result.errors, mode: result.mode });
    return result;
  }
}

export async function syncRecitersOnly(): Promise<SyncResult> {
  const result: SyncResult = { ok: false, mode: "reciters-only", warnings: [], errors: [] };
  const locked = await acquireSyncLock();
  if (!locked) return { ...result, errors: ["Sync already running"] };
  try {
    const sql = getSql();
    const counts = await sql`SELECT (SELECT count(*)::int FROM wird.chapters) AS chapters, (SELECT count(*)::int FROM wird.verses) AS verses`;
    const c = counts[0] as { chapters: number; verses: number };
    if (c.chapters !== 114 || c.verses !== 6236) throw new Error(`Cannot sync reciters before quran_core is complete (chapters=${c.chapters}, verses=${c.verses})`);
    result.chapters = c.chapters; result.verses = c.verses;

    const resolved = await resolveSupportedReciters(result);
    await mapWithConcurrency(resolved, 2, async (item) => {
      try {
        const stats = await syncChapterRecitation(item.reciter.id);
        if (stats.chapters === 114 && stats.withTimestamps === 114 && stats.failedChapters.length === 0) {
          await getSql()`UPDATE wird.reciters SET is_supported = true, updated_at = now() WHERE chapter_reciter_id = ${item.reciter.id}`;
        }
        const rr = result.recitersResolved?.find((r) => r.key === item.def.key);
        if (rr) {
          rr.chaptersAvailable = stats.chapters;
          rr.chaptersExpected = 114;
          rr.chaptersWithTimestamps = stats.withTimestamps;
          rr.chaptersWithWordSegments = stats.withWordSegments;
          rr.segmentsStored = stats.segmentsStored;
          rr.skippedComplete = stats.skippedComplete;
          rr.failedChapters = stats.failedChapters;
        }
        if (stats.chapters === 0) result.warnings.push(`No chapter audio found for ${item.def.key} (chapter_reciter_id=${item.reciter.id})`);
        if (stats.chapters > 0 && stats.chapters < 114) result.warnings.push(`${item.def.key} has ${stats.chapters}/114 chapters`);
        if (stats.failedChapters.length > 0) result.warnings.push(`${item.def.key} failed chapters: ${stats.failedChapters.slice(0, 12).join(",")}${stats.failedChapters.length > 12 ? "..." : ""}`);
        if (stats.withTimestamps < stats.chapters) result.warnings.push(`${item.def.key} missing timestamps for ${stats.chapters - stats.withTimestamps} stored chapters`);
        if (stats.withWordSegments < stats.chapters) result.warnings.push(`${item.def.key} missing word segments for ${stats.chapters - stats.withWordSegments} stored chapters`);
      } catch (e) {
        result.errors.push(`Failed syncing reciter ${item.def.key} (${item.reciter.id}): ${e instanceof Error ? e.message : String(e)}`);
      }
    });

    // Final DB validation (source of truth)
    const final = await sql`
      SELECT
        (SELECT count(*)::int FROM wird.reciters WHERE is_supported=true) as supported_reciters,
        (SELECT count(*)::int FROM wird.reciter_chapter_audio a JOIN wird.reciters r ON r.chapter_reciter_id=a.chapter_reciter_id WHERE r.is_supported=true) as audio_rows,
        (SELECT count(*)::int FROM wird.reciter_chapter_audio a JOIN wird.reciters r ON r.chapter_reciter_id=a.chapter_reciter_id WHERE r.is_supported=true AND a.audio_url IS NOT NULL AND btrim(a.audio_url) <> '') as audio_with_url,
        (SELECT count(*)::int FROM wird.reciter_chapter_audio a JOIN wird.reciters r ON r.chapter_reciter_id=a.chapter_reciter_id WHERE r.is_supported=true AND a.has_timestamps=true) as audio_with_timestamps,
        (SELECT count(*)::int FROM wird.reciter_chapter_audio a JOIN wird.reciters r ON r.chapter_reciter_id=a.chapter_reciter_id WHERE r.is_supported=true AND a.has_word_segments=true) as audio_with_word_segments,
        (SELECT count(*)::int FROM (SELECT chapter_reciter_id,chapter_id,count(*) c FROM wird.reciter_chapter_segments GROUP BY 1,2 HAVING count(*)=0) d) as _unused
    ` as Array<Record<string, number>>;
    const f = final[0];
    const expectedAudio = (f?.supported_reciters ?? 0) * 114;
    const missingByReciter = result.recitersResolved?.filter((r) => (r.chaptersAvailable ?? 0) < 114 || (r.failedChapters?.length ?? 0) > 0) ?? [];
    if ((f?.supported_reciters ?? 0) !== SUPPORTED_RECITERS.length) result.errors.push(`Supported reciters count is ${f?.supported_reciters ?? 0} (expected ${SUPPORTED_RECITERS.length})`);
    if ((f?.audio_rows ?? 0) !== expectedAudio) result.errors.push(`Audio rows ${f?.audio_rows ?? 0}/${expectedAudio}`);
    if ((f?.audio_with_url ?? 0) !== expectedAudio) result.errors.push(`Audio rows with URL ${f?.audio_with_url ?? 0}/${expectedAudio}`);
    if ((f?.audio_with_timestamps ?? 0) !== expectedAudio) result.errors.push(`Timestamped chapter rows ${f?.audio_with_timestamps ?? 0}/${expectedAudio}`);
    if ((f?.audio_with_word_segments ?? 0) !== expectedAudio) result.errors.push(`Word-segment chapter rows ${f?.audio_with_word_segments ?? 0}/${expectedAudio}`);
    if (missingByReciter.length > 0) result.errors.push(`Incomplete reciters: ${missingByReciter.map((r)=>`${r.key}:${r.chaptersAvailable}/114`).join(', ')}`);

    result.ok = result.errors.length === 0;
    await releaseSyncLock(result.ok, result.ok ? null : (result.errors[0] ?? result.warnings[0] ?? "Reciter sync incomplete"), {
      mode: "reciters-only",
      chapters: result.chapters,
      verses: result.verses,
      recitersResolved: result.recitersResolved,
      warnings: result.warnings,
      errors: result.errors,
      finishedAt: new Date().toISOString(),
    });
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    result.errors.push(msg);
    await releaseSyncLock(false, msg, { warnings: result.warnings, errors: result.errors, mode: "reciters-only" });
    return result;
  }
}

export async function getSyncFreshness(maxAgeDays = Number(process.env.QURAN_SYNC_MAX_AGE_DAYS || 7)) {
  const sql = getSql();
  const rows = await sql`
    SELECT last_success_at, last_attempt_at, last_error, status, is_running, details
    FROM wird.quran_sync_state WHERE id = 1 LIMIT 1
  `;
  const row = rows[0] as { last_success_at: string | null; last_attempt_at: string | null; last_error: string | null; status: string; is_running: boolean; details: unknown } | undefined;
  const lastSuccess = row?.last_success_at ? new Date(row.last_success_at) : null;
  const ageMs = lastSuccess ? Date.now() - lastSuccess.getTime() : null;
  const maxAgeMs = maxAgeDays * 24 * 60 * 60 * 1000;
  return {
    status: row?.status ?? "unknown",
    isRunning: row?.is_running ?? false,
    lastSuccessAt: row?.last_success_at ?? null,
    lastAttemptAt: row?.last_attempt_at ?? null,
    lastError: row?.last_error ?? null,
    maxAgeDays,
    isStale: ageMs == null ? true : ageMs > maxAgeMs,
    ageHours: ageMs == null ? null : Math.round(ageMs / 36_000) / 10,
    details: row?.details ?? null,
  };
}
