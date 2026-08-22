-- Remove the Background Templates feature (Google flow generates video/audio/text itself)
DROP TABLE IF EXISTS templates;

ALTER TABLE videos DROP COLUMN IF EXISTS template_id;
