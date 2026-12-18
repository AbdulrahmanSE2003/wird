import { describe, expect, it } from "vitest";

import { asInt } from "../sync";
import {
  isValidHttpUrl,
  matchesReciter,
  normalizeVerseSegments,
  normalizeWordSegments,
  pickBestMatch,
} from "../sync";
import { shouldRetry } from "../client";
import type { ChapterReciter } from "../sync";
import type { SupportedReciterDef } from "../../quran/supported-reciters";

const def: SupportedReciterDef = {
  key: "test-reciter",
  rank: 1,
  nameArabic: "اختبار",
  nameEnglish: "Test Reciter",
  nameHints: ["test reciter", "tester"],
  preferMurattal: true,
};

describe("asInt", () => {
  it("returns null for non-numbers", () => {
    expect(asInt(null)).toBeNull();
    expect(asInt(undefined)).toBeNull();
    expect(asInt("5")).toBeNull();
    expect(asInt(NaN)).toBeNull();
    expect(asInt(Infinity)).toBeNull();
  });
  it("truncates finite numbers", () => {
    expect(asInt(5)).toBe(5);
    expect(asInt(5.9)).toBe(5);
    expect(asInt(-3.2)).toBe(-3);
  });
});

describe("isValidHttpUrl", () => {
  it("accepts https and http", () => {
    expect(isValidHttpUrl("https://download.quranicaudio.com/qdc/abdul_baset/murattal/1.mp3")).toBe(true);
    expect(isValidHttpUrl("http://example.com/audio.mp3")).toBe(true);
  });
  it("rejects invalid schemes and malformed values", () => {
    expect(isValidHttpUrl("")).toBe(false);
    expect(isValidHttpUrl("ftp://example.com/x.mp3")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);
    expect(isValidHttpUrl("https://")).toBe(false);
  });
});

describe("normalizeWordSegments", () => {
  it("accepts [wordIndex, fromMs, toMs] arrays", () => {
    const out = normalizeWordSegments([
      [1, 0, 1040],
      [2, 1040, 1660],
    ]);
    expect(out).toEqual([[1, 0, 1040], [2, 1040, 1660]]);
  });
  it("rejects inverted word timestamps", () => {
    expect(normalizeWordSegments([[1, 1000, 500]])).toBeNull();
  });
  it("rejects non-numeric entries", () => {
    expect(normalizeWordSegments([[1, "a", 3]])).toBeNull();
    expect(normalizeWordSegments([{ word: 1 }])).toBeNull();
    expect(normalizeWordSegments("not-array")).toBeNull();
  });
  it("accepts object-form segments", () => {
    const out = normalizeWordSegments([
      { word: 1, from: 0, to: 1040 },
      { word_index: 2, from_ms: 1040, to_ms: 1660 },
    ]);
    expect(out).toEqual([[1, 0, 1040], [2, 1040, 1660]]);
  });
});

describe("normalizeVerseSegments", () => {
  const valid = [
    {
      verse_key: "1:1",
      verse_number: 1,
      timestamp_from: 0,
      timestamp_to: 4370,
      duration: 4370,
      segments: [
        [1, 0, 1040],
        [2, 1040, 1660],
      ],
    },
  ];

  it("accepts valid timestamps and word segments", () => {
    const res = normalizeVerseSegments(valid);
    expect(res.timestampError).toBeNull();
    expect(res.verses).toHaveLength(1);
    expect(res.verses[0].hasWordSegments).toBe(true);
    expect(res.verses[0].segmentsJson).toBeTruthy();
  });

  it("rejects inverted verse timestamps", () => {
    const res = normalizeVerseSegments([
      { ...valid[0], timestamp_from: 5000, timestamp_to: 4000 },
    ]);
    expect(res.timestampError).toBe("segment_timestamp_order_invalid");
    expect(res.verses).toHaveLength(0);
  });

  it("rejects missing timestamps", () => {
    const res = normalizeVerseSegments([
      { ...valid[0], timestamp_from: null, timestamp_to: 4370 },
    ]);
    expect(res.timestampError).toBe("segment_timestamp_missing");
  });

  it("soft-fails on malformed word segments but keeps valid timestamps", () => {
    const res = normalizeVerseSegments([
      { ...valid[0], segments: [[1, 1000, 500]] }, // inverted word timestamps
    ]);
    expect(res.timestampError).toBeNull();
    expect(res.verses).toHaveLength(1);
    expect(res.verses[0].hasWordSegments).toBe(false);
    expect(res.verses[0].segmentsJson).toBeNull();
    // Verse timestamp is still valid
    expect(res.verses[0].fromMs).toBe(0);
    expect(res.verses[0].toMs).toBe(4370);
  });

  it("normalizes negative source duration to to-from", () => {
    const res = normalizeVerseSegments([
      { ...valid[0], duration: -4370 },
    ]);
    expect(res.timestampError).toBeNull();
    expect(res.verses[0].durationMs).toBe(4370);
  });
});

describe("shouldRetry", () => {
  it("retries 429 and 5xx", () => {
    expect(shouldRetry(429)).toBe(true);
    expect(shouldRetry(500)).toBe(true);
    expect(shouldRetry(503)).toBe(true);
  });
  it("does not retry 4xx or 2xx", () => {
    expect(shouldRetry(400)).toBe(false);
    expect(shouldRetry(401)).toBe(false);
    expect(shouldRetry(404)).toBe(false);
    expect(shouldRetry(200)).toBe(false);
  });
});

describe("matchesReciter / pickBestMatch", () => {
  const murattal: ChapterReciter = {
    id: 2,
    name: "Abdul Baset Abdul Samad",
    translated_name: { name: "Abdul Baset Abdul Samad" },
    style: { name: "Murattal" },
    qirat: { name: "Hafs" },
    approved: true,
  };
  const mujawwad: ChapterReciter = {
    id: 3,
    name: "Abdul Baset Abdul Samad",
    translated_name: { name: "Abdul Baset Abdul Samad" },
    style: { name: "Mujawwad" },
    qirat: { name: "Hafs" },
    approved: true,
  };

  it("prefers Murattal over other styles", () => {
    const picked = pickBestMatch(def, [mujawwad, murattal]);
    expect(picked?.id).toBe(2);
  });

  it("matches by name hint", () => {
    const matching: ChapterReciter = { ...murattal, name: "Test Reciter" };
    expect(matchesReciter(def, matching)).toBe(true);
    const unrelated: ChapterReciter = { ...murattal, name: "Unrelated" };
    expect(matchesReciter(def, unrelated)).toBe(false);
  });

  it("returns null for empty candidates", () => {
    expect(pickBestMatch(def, [])).toBeNull();
  });
});
