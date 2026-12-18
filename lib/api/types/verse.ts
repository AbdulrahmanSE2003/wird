import type { ApiResponse } from "./common";
import type { Chapter } from "./chapter";

export type Verse = {
  id: number;
  verseNumber: number;
  verseKey: string;
  textUthmani: string;
  textQpcHafs: string | null;
  juzNumber: number | null;
  hizbNumber: number | null;
  rubElHizbNumber: number | null;
  pageNumber: number | null;
};

export type VerseSegment = {
  verseNumber: number;
  verseKey: string | null;
  fromMs: number;
  toMs: number;
  durationMs: number | null;
  words: Array<[number, number, number]> | null;
};

export type VerseRange = {
  from: number;
  to: number;
  segmentCount: number;
  isComplete: boolean;
  startMs: number | null;
  endMs: number | null;
  hasWordSegments: boolean;
  segments: VerseSegment[];
};

export type GetVersesQuery = {
  chapterId: string;
  from: string;
  to: string;
};

export type VersesChapter = Pick<
  Chapter,
  "id" | "chapterNumber" | "nameArabic" | "nameSimple" | "versesCount"
>;

export type VersesResponse = ApiResponse<
  {
    chapter: VersesChapter;
    from: number;
    to: number;
    verses: Verse[];
  },
  {
    source: string;
  }
>;
