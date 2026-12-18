import type { ApiResponse, SyncFreshness } from "./common"

export type RawReciter = {
  chapter_reciter_id: number
  reciter_person_id: number | null
  name_arabic: string | null
  name_english: string | null
  qirat_name_arabic: string | null
  qirat_name_english: string | null
  style_name: string | null
  approved: boolean | null
  is_supported: boolean
  supported_rank: number | null
}

export function mapReciter(raw: RawReciter): Reciter {
  return {
    chapterReciterId: raw.chapter_reciter_id,
    reciterPersonId: raw.reciter_person_id,
    nameArabic: raw.name_arabic,
    nameEnglish: raw.name_english,
    qiratNameArabic: raw.qirat_name_arabic,
    qiratNameEnglish: raw.qirat_name_english,
    styleName: raw.style_name,
    approved: raw.approved,
    isSupported: raw.is_supported,
    supportedRank: raw.supported_rank,
  }
}

export type Reciter = {
  chapterReciterId: number
  reciterPersonId: number | null
  nameArabic: string | null
  nameEnglish: string | null
  qiratNameArabic: string | null
  qiratNameEnglish: string | null
  styleName: string | null
  approved: boolean | null
  isSupported: boolean
  supportedRank: number | null
}

export type RecitersResponse = ApiResponse<
  RawReciter[],
  {
    count: number
    sync: SyncFreshness | null
  }
>
