-- Wird Quran data schema (private). Do NOT store Quran content in public/.
CREATE SCHEMA IF NOT EXISTS wird;

CREATE TABLE IF NOT EXISTS wird.schema_migrations (
  id text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wird.quran_sync_state (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_attempt_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  last_error_at timestamptz,
  status text NOT NULL DEFAULT 'idle',
  is_running boolean NOT NULL DEFAULT false,
  sync_mode text,
  quran_core_next_sync_token text,
  quran_core_last_sequence bigint,
  quran_core_last_sync_until bigint,
  quran_core_etag text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO wird.quran_sync_state (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS wird.chapters (
  id smallint PRIMARY KEY, -- 1-114
  chapter_number smallint NOT NULL UNIQUE,
  name_arabic text NOT NULL,
  name_simple text NOT NULL,
  name_complex text,
  translated_name_en text,
  verses_count smallint NOT NULL,
  revelation_place text,
  revelation_order smallint,
  pages jsonb,
  bismillah_pre boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint
);

CREATE TABLE IF NOT EXISTS wird.verses (
  id int PRIMARY KEY,
  chapter_id smallint NOT NULL REFERENCES wird.chapters(id) ON DELETE CASCADE,
  verse_number int NOT NULL,
  verse_index int,
  verse_key text NOT NULL UNIQUE, -- e.g. 2:255
  text_uthmani text NOT NULL,
  text_qpc_hafs text,
  juz_number smallint,
  hizb_number smallint,
  rub_el_hizb_number smallint,
  page_number smallint,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint,
  UNIQUE (chapter_id, verse_number)
);

CREATE INDEX IF NOT EXISTS verses_chapter_id_idx ON wird.verses(chapter_id);
CREATE INDEX IF NOT EXISTS verses_verse_key_idx ON wird.verses(verse_key);
CREATE INDEX IF NOT EXISTS verses_juz_idx ON wird.verses(juz_number);

CREATE TABLE IF NOT EXISTS wird.juz_boundaries (
  juz_number smallint PRIMARY KEY,
  first_verse_id int,
  last_verse_id int,
  verses_count int,
  verse_mapping jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint
);

CREATE TABLE IF NOT EXISTS wird.hizb_boundaries (
  hizb_number smallint PRIMARY KEY,
  first_verse_id int,
  last_verse_id int,
  verses_count int,
  verse_mapping jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint
);

CREATE TABLE IF NOT EXISTS wird.rub_el_hizb_boundaries (
  rub_el_hizb_number smallint PRIMARY KEY,
  first_verse_id int,
  last_verse_id int,
  verses_count int,
  verse_mapping jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint
);

CREATE TABLE IF NOT EXISTS wird.reciters (
  chapter_reciter_id int PRIMARY KEY, -- /resources/chapter_reciters id (Audio::Recitation id namespace)
  reciter_person_id int,
  name_arabic text,
  name_english text,
  qirat_name_arabic text,
  qirat_name_english text,
  style_name text,
  relative_path text,
  format text,
  files_size bigint,
  approved boolean,
  is_supported boolean NOT NULL DEFAULT false,
  supported_rank smallint,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_payload jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS wird.reciter_chapter_audio (
  chapter_reciter_id int NOT NULL REFERENCES wird.reciters(chapter_reciter_id) ON DELETE CASCADE,
  chapter_id smallint NOT NULL REFERENCES wird.chapters(id) ON DELETE CASCADE,
  audio_url text NOT NULL,
  audio_format text,
  file_size bigint,
  duration_ms int,
  has_timestamps boolean NOT NULL DEFAULT false,
  has_word_segments boolean NOT NULL DEFAULT false,
  segment_count int NOT NULL DEFAULT 0,
  source_record_id bigint,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint,
  PRIMARY KEY (chapter_reciter_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS reciter_chapter_audio_reciter_idx ON wird.reciter_chapter_audio(chapter_reciter_id);

CREATE TABLE IF NOT EXISTS wird.reciter_chapter_segments (
  chapter_reciter_id int NOT NULL,
  chapter_id smallint NOT NULL,
  verse_id int,
  verse_number int NOT NULL,
  verse_key text,
  timestamp_from_ms int NOT NULL,
  timestamp_to_ms int NOT NULL,
  duration_ms int,
  segments jsonb, -- original [[word_index,start_ms,end_ms],...]
  source_record_id bigint,
  updated_at timestamptz NOT NULL DEFAULT now(),
  source_sequence bigint,
  PRIMARY KEY (chapter_reciter_id, chapter_id, verse_number),
  FOREIGN KEY (chapter_reciter_id, chapter_id) REFERENCES wird.reciter_chapter_audio(chapter_reciter_id, chapter_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS reciter_segments_lookup_idx ON wird.reciter_chapter_segments(chapter_reciter_id, chapter_id);

CREATE TABLE IF NOT EXISTS wird.resource_sync_state (
  resource_group text NOT NULL,
  resource_id text NOT NULL,
  next_sync_token text,
  last_sync_at timestamptz,
  last_success_at timestamptz,
  last_sync_until_sequence bigint,
  last_snapshot_etag text,
  last_error text,
  last_error_at timestamptz,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (resource_group, resource_id)
);

INSERT INTO wird.schema_migrations (id) VALUES ('001_init') ON CONFLICT (id) DO NOTHING;
