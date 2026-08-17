ALTER TABLE products ADD COLUMN IF NOT EXISTS external_id VARCHAR(100);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_platform_external ON products(platform, external_id);
