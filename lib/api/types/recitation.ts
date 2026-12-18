import type { ApiResponse } from "./common";
import type { VerseRange } from "./verse";

export type RecitationMetadata = {
  reciterId: number;
  chapterId: number;
  chapterNumber: number;
  chapterNameArabic: string;
  chapterNameSimple: string;
  versesCount: number;
  audioUrl: string;
  audioFormat: string | null;
  fileSize: number | null;
  durationMs: number | null;
  hasTimestamps: boolean;
  hasWordSegments: boolean;
  segmentCount: number;
};

export type GetRecitationsQuery = {
  reciterId: string;
  chapterId: string;
  surahId?: string;
  from?: string;
  to?: string;
};

export type RecitationsResponse = ApiResponse<
  RecitationMetadata & {
    range: VerseRange | null;
  },
  {
    source: string;
  }
>;
