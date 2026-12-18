import type { ApiResponse } from "./common"

export type Chapter = {
  id: number
  chapterNumber: number
  nameArabic: string
  nameSimple: string
  nameComplex: string | null
  translatedNameEn: string | null
  versesCount: number
  revelationPlace: string | null
  revelationOrder: number | null
  bismillahPre: boolean
}

export type ChapterWithAudio = Chapter & {
  audioUrl: string
  durationMs: number | null
  hasTimestamps: boolean
}

export type GetChaptersQuery = {
  reciterId?: string | number
}

export type ChaptersMeta = {
  count: number
  reciterId: number | null
  filteredByReciter: boolean
}

export type ChaptersResponse = ApiResponse<
  Chapter[] | ChapterWithAudio[],
  ChaptersMeta
>