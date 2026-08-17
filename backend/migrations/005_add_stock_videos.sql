CREATE TABLE IF NOT EXISTS stock_videos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'hook', 'showcase', 'outro_cta', 'lifestyle', 'beauty', 'tech'
  duration_seconds NUMERIC(5, 2) NOT NULL DEFAULT 5.0,
  aspect_ratio VARCHAR(20) NOT NULL DEFAULT '9:16',
  file_path VARCHAR(1000) NOT NULL,
  thumbnail_url VARCHAR(1000),
  tags VARCHAR(500),
  source VARCHAR(50) NOT NULL DEFAULT 'local',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stock_videos_category ON stock_videos(category);
