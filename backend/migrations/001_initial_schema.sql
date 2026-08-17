CREATE TABLE IF NOT EXISTS products (
  id            SERIAL PRIMARY KEY,
  platform      VARCHAR(20) NOT NULL,
  name          VARCHAR(500) NOT NULL,
  price         NUMERIC(12,2) NOT NULL DEFAULT 0,
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  sales_count   INTEGER NOT NULL DEFAULT 0,
  raw_data      JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rankings (
  id            SERIAL PRIMARY KEY,
  product_id    INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  score         NUMERIC(10,4) NOT NULL DEFAULT 0,
  rank_position INTEGER NOT NULL,
  ranked_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS videos (
  id            SERIAL PRIMARY KEY,
  product_id    INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  status        VARCHAR(20) NOT NULL DEFAULT 'pending',
  file_path     VARCHAR(1000),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS posts (
  id            SERIAL PRIMARY KEY,
  video_id      INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  platform      VARCHAR(20) NOT NULL,
  status        VARCHAR(20) NOT NULL DEFAULT 'pending',
  posted_at     TIMESTAMPTZ,
  result        JSONB
);

CREATE INDEX idx_rankings_product ON rankings(product_id);
CREATE INDEX idx_rankings_ranked_at ON rankings(ranked_at);
CREATE INDEX idx_videos_product ON videos(product_id);
CREATE INDEX idx_posts_video ON posts(video_id);
