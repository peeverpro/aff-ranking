-- Add missing columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url VARCHAR(1000);

-- Add missing columns to videos table for 7-step Veo workflow
ALTER TABLE videos ADD COLUMN IF NOT EXISTS script_text TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS veo_prompt TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS caption TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS hashtags TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(1000);
ALTER TABLE videos ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Add missing columns to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS clicks INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS conversions INTEGER DEFAULT 0;
