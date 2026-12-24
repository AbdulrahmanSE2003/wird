import { NextRequest, NextResponse } from "next/server";

import { dbConfigured } from "@/lib/db";
import { getChapterById, getRecitationMetadata, getSegmentsByRange } from "@/lib/quran/queries";
import { parseChapterId, parseReciterId, parseVerseNumber } from "@/lib/quran/validation";
import { clipDuration, MAX_CLIP_DURATION_MS } from "@/lib/quran/clip-duration";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!dbConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  }
  const sp = req.nextUrl.searchParams;
  const reciterId = parseReciterId(sp.get("reciterId"));
  const chapterId = parseChapterId(sp.get("chapterId") ?? sp.get("surahId"));
  const fromRaw = sp.get("from");
  const toRaw = sp.get("to");
  const from = fromRaw ? parseVerseNumber(fromRaw) : null;
  const to = toRaw ? parseVerseNumber(toRaw) : null;

  if (!reciterId || !chapterId) {
    return NextResponse.json({ error: "reciterId and chapterId are required" }, { status: 400 });
  }
  if ((fromRaw && !from) || (toRaw && !to)) {
    return NextResponse.json({ error: "Invalid from/to verse number" }, { status: 400 });
  }
  if ((from && !to) || (!from && to)) {
    return NextResponse.json({ error: "Provide both from and to, or neither" }, { status: 400 });
  }
  if (from && to && from > to) {
    return NextResponse.json({ error: "from must be <= to" }, { status: 400 });
  }

  try {
    const [chapter, recitation] = await Promise.all([getChapterById(chapterId), getRecitationMetadata(reciterId, chapterId)]);
    if (!chapter) return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    if (!recitation) return NextResponse.json({ error: "Recitation not available for this reciter/chapter" }, { status: 404 });

    if (from && from > chapter.verses_count) {
      return NextResponse.json({ error: "from is outside chapter verse range" }, { status: 400 });
    }
    if (to && to > chapter.verses_count) {
      return NextResponse.json({ error: "to is outside chapter verse range" }, { status: 400 });
    }

    let range = null;
    if (from && to) {
      const segments = await getSegmentsByRange(reciterId, chapterId, from, to);
      const duration = clipDuration(segments.map((segment) => ({
        verseNumber: segment.verse_number,
        fromMs: segment.timestamp_from_ms,
        toMs: segment.timestamp_to_ms,
      })), from, to);
      if (duration === null) return NextResponse.json({ error: "Verse timings are incomplete or invalid" }, { status: 409 });
      if (duration > MAX_CLIP_DURATION_MS) return NextResponse.json({ error: "Recitation range exceeds 150 seconds", durationMs: duration }, { status: 422 });
      const missing = segments.length !== (to - from + 1);
      const first = segments[0];
      const last = segments[segments.length - 1];
      range = {
        from,
        to,
        segmentCount: segments.length,
        isComplete: !missing,
        startMs: first?.timestamp_from_ms ?? null,
        endMs: last?.timestamp_to_ms ?? null,
        hasWordSegments: segments.some((s) => Array.isArray(s.segments) && (s.segments as unknown[]).length > 0),
        segments: segments.map((s) => ({
          verseNumber: s.verse_number,
          verseKey: s.verse_key,
          fromMs: s.timestamp_from_ms,
          toMs: s.timestamp_to_ms,
          durationMs: s.duration_ms,
          words: s.segments,
        })),
      };
    }

    return NextResponse.json(
      {
        data: {
          reciterId,
          chapterId,
          chapterNumber: recitation.chapter_number,
          chapterNameArabic: recitation.name_arabic,
          chapterNameSimple: recitation.name_simple,
          versesCount: recitation.verses_count,
          audioUrl: recitation.audio_url,
          audioFormat: recitation.audio_format,
          fileSize: recitation.file_size,
          durationMs: recitation.duration_ms,
          hasTimestamps: recitation.has_timestamps,
          hasWordSegments: recitation.has_word_segments,
          segmentCount: recitation.segment_count,
          range,
        },
        meta: {
          source: "Quran Foundation Content API (metadata/timestamps synced to private DB); audio is referenced by official URL only",
        },
      },
      { headers: { "Cache-Control": "private, max-age=300, stale-while-revalidate=3600" } },
    );
  } catch (e) {
    console.error("GET /api/recitations failed", e);
    return NextResponse.json({ error: "Failed to load recitation metadata" }, { status: 500 });
  }
}
