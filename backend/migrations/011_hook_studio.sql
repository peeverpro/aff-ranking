CREATE TABLE IF NOT EXISTS hook_studio_projects (
  id            SERIAL PRIMARY KEY,
  product_link  TEXT NOT NULL DEFAULT '',
  platform      VARCHAR(20) NOT NULL DEFAULT 'tiktok',
  product_name  VARCHAR(500) NOT NULL DEFAULT '',
  image_paths   JSONB NOT NULL DEFAULT '[]',
  storyboard    JSONB NOT NULL DEFAULT '[]',
  script_text   TEXT NOT NULL DEFAULT '',
  hook_script   TEXT NOT NULL DEFAULT '',
  caption       TEXT NOT NULL DEFAULT '',
  hashtags      TEXT NOT NULL DEFAULT '',
  status        VARCHAR(20) NOT NULL DEFAULT 'processing',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hook_studio_created ON hook_studio_projects(created_at);