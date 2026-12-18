export type ChapterRow = {
  id: number;
  chapter_number: number;
  name_arabic: string;
  name_simple: string;
  name_complex: string | null;
  translated_name_en: string | null;
  verses_count: number;
  revelation_place: string | null;
  revelation_order: number | null;
  bismillah_pre: boolean;
};

export type VerseRow = {
  id: number;
  chapter_id: number;
  verse_number: number;
  verse_key: string;
  text_uthmani: string;
  text_qpc_hafs: string | null;
  juz_number: number | null;
  hizb_number: number | null;
  rub_el_hizb_number: number | null;
  page_number: number | null;
};

export type ReciterRow = {
  chapter_reciter_id: number;
  reciter_person_id: number | null;
  name_arabic: string | null;
  name_english: string | null;
  qirat_name_arabic: string | null;
  qirat_name_english: string | null;
  style_name: string | null;
  approved: boolean | null;
  is_supported: boolean;
  supported_rank: number | null;
};

export type ReciterChapterAudioRow = {
  chapter_reciter_id: number;
  chapter_id: number;
  audio_url: string;
  audio_format: string | null;
  file_size: number | null;
  duration_ms: number | null;
  has_timestamps: boolean;
  has_word_segments: boolean;
  segment_count: number;
};

export type SegmentRow = {
  verse_number: number;
  verse_key: string | null;
  timestamp_from_ms: number;
  timestamp_to_ms: number;
  duration_ms: number | null;
  segments: unknown;
};

export type SyncState = {
  last_attempt_at: string | null;
  last_success_at: string | null;
  last_error: string | null;
  last_error_at: string | null;
  status: string;
  is_running: boolean;
  quran_core_next_sync_token: string | null;
  details: Record<string, unknown>;
};
