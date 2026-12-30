-- Admin-managed content: waiting topics controls, media library, site settings, login rate limiting.

ALTER TABLE wird.waiting_topics ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE wird.waiting_topics ADD COLUMN IF NOT EXISTS sort_order int NOT NULL DEFAULT 0;
ALTER TABLE wird.waiting_topics ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS waiting_topics_active_idx ON wird.waiting_topics(is_active);

CREATE TABLE IF NOT EXISTS wird.media_categories (
  id text PRIMARY KEY,
  label text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO wird.media_categories (id, label, sort_order) VALUES
  ('islamic', 'إسلاميات', 1),
  ('peace', 'سكينة وطبيعة', 2),
  ('water', 'مياه وأمطار', 3),
  ('retro', 'أجواء كلاسيكية', 4),
  ('travel', 'سفر ورحلات', 5)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS wird.media_assets (
  id text PRIMARY KEY,
  label text NOT NULL,
  category text NOT NULL REFERENCES wird.media_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  type text NOT NULL CHECK (type IN ('image', 'video')),
  source_kind text NOT NULL DEFAULT 'static' CHECK (source_kind IN ('static', 'url', 'upload')),
  src text NOT NULL DEFAULT '',
  duration numeric,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'ready' CHECK (status IN ('uploading', 'ready')),
  file_name text,
  file_mime text,
  file_size bigint,
  chunk_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS media_assets_category_idx ON wird.media_assets(category);
CREATE INDEX IF NOT EXISTS media_assets_status_idx ON wird.media_assets(status, is_active);

CREATE TABLE IF NOT EXISTS wird.media_chunks (
  asset_id text NOT NULL REFERENCES wird.media_assets(id) ON DELETE CASCADE,
  chunk_index int NOT NULL,
  data text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (asset_id, chunk_index)
);

CREATE TABLE IF NOT EXISTS wird.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS wird.admin_login_attempts (
  key text PRIMARY KEY,
  attempts int NOT NULL DEFAULT 0,
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO wird.schema_migrations (id) VALUES ('004_admin_content') ON CONFLICT (id) DO NOTHING;
