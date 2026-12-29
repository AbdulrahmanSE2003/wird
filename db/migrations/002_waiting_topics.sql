CREATE TABLE IF NOT EXISTS wird.waiting_topics (
  id text PRIMARY KEY,
  category text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  explanation text NOT NULL,
  attribution text NOT NULL,
  grade text NOT NULL,
  reference text NOT NULL,
  source_name text NOT NULL,
  source_url text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO wird.schema_migrations (id) VALUES ('002_waiting_topics') ON CONFLICT (id) DO NOTHING;
