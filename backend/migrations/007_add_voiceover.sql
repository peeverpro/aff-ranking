-- Thai AI voiceover pipeline: store TTS audio, subtitles and chosen voice
ALTER TABLE videos ADD COLUMN IF NOT EXISTS audio_path VARCHAR(1000);
ALTER TABLE videos ADD COLUMN IF NOT EXISTS subtitle_path VARCHAR(1000);
ALTER TABLE videos ADD COLUMN IF NOT EXISTS tts_voice VARCHAR(100);
ALTER TABLE videos ADD COLUMN IF NOT EXISTS tts_status VARCHAR(20) DEFAULT 'none';
