const { execFile } = require('child_process');
const ffmpegPath = require('ffmpeg-static');
const fs = require('fs');
const path = require('path');

const VOICEOVER_DIR = path.join(__dirname, '..', 'storage', 'voiceover');

function ensureVoiceoverDir() {
  if (!fs.existsSync(VOICEOVER_DIR)) fs.mkdirSync(VOICEOVER_DIR, { recursive: true });
}

// Thai voices available on Microsoft Edge Read Aloud
const THAI_VOICES = ['th-TH-PremwadeeNeural', 'th-TH-NiwatNeural'];
const DEFAULT_THAI_VOICE = 'th-TH-PremwadeeNeural';

function getThaiVoices() {
  return THAI_VOICES;
}

// Remove section labels like "1. Hook (0-3s):", emoji, asterisks and normalize
function cleanScriptForTTS(scriptText) {
  if (!scriptText) return '';
  const lines = String(scriptText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const timi = lines
    // drop timestamp headers "[0:00-0:03] HOOK ..." (keep the rest of line)
    .map((line) => line.replace(/^\[[\d:.\-\s]{5,}\][ \t]*[A-Za-z\u0E00-\u0E7F ]*[:：]?[ \t]*\s*/i, ''))
    // "1. Hook (0-3s): ...", "2. Feature & Benefit (4-15s): ...", "3. CTA (16-25s): ..."
    .map((line) =>
      line
        .replace(/^\d+\.\s+[A-Za-z&()\-/ ]+\(\d+[\d\-\s]*s?\)\s*[:：]?\s*/i, '')
        .replace(/^\d+\.?\s*[:：]?\s*/, '')
    )
    // remove parenthetical camera/action notes (ทิศการถ่าย) — Thai or Latin parens
    .map((line) => line.replace(/（[^（）]*）/g, '').replace(/\([^)]*\)/g, ''))
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const cleaned = timi
    // drop pure direction-label lines ("โคลสอัพมือถือ... พูดพร้อมซับไตเติ้ล:") that hold no dialogue
    .filter((line) => !/[:：]$/.test(line));

  const joined = cleaned.filter(Boolean).join(' ');

  return (
    joined
      // remove emoji & decorative symbols
      .replace(
        /[\u{1F000}-\u{1F9FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{00A9}\u{00AE}\u{203C}\u{2049}\u{2122}\u{2714}\u{2716}\u{2718}\u{2611}\u{25AA}]/gu,
        ''
      )
      .replace(/\*/g, '')
      .replace(/[“”‘’«»]/g, '"')
      .replace(/\s{2,}/g, ' ')
      .trim()
  );
}

// Escape text for SSML
function escapeSSML(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Generate Thai voiceover using Microsoft Edge Read Aloud (free, no API key).
 */
async function synthThaiSpeech(text, { voice = DEFAULT_THAI_VOICE, rate = '+0%' } = {}) {
  let edge;
  try {
    edge = await import('edge-tts-universal');
  } catch (err) {
    throw new Error(`edge-tts-universal is not available: ${err.message}`);
  }
  if (!edge.EdgeTTS) throw new Error('edge-tts-universal failed to load');

  const cleanText = escapeSSML(cleanScriptForTTS(text));
  if (!cleanText) return { audio: null, wordBoundaries: [] };

  // Microsoft's endpoint is flaky for longer/mixed texts — retry with backoff
  const MAX_RETRIES = 3;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const tts = new edge.EdgeTTS(cleanText, voice, { rate });
    try {
      const result = await tts.synthesize();
      if (result.audio) {
        const audio = Buffer.from(await result.audio.arrayBuffer());
        if (audio.length > 0) {
          return {
            audio,
            wordBoundaries: result.subtitle || [],
            spokenText: cleanText,
          };
        }
      }
      console.warn(`[TTS] no audio on attempt ${attempt}/${MAX_RETRIES} (text len ${cleanText.length})`);
    } catch (err) {
      console.warn(`[TTS] synth failed on attempt ${attempt}/${MAX_RETRIES}: ${err.message}`);
    }
    if (attempt < MAX_RETRIES) {
      const delay = 3000 * attempt + Math.floor(Math.random() * 1500);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  console.warn(`[TTS] giving up after ${MAX_RETRIES} attempts — no audio received`);
  const tts = new edge.EdgeTTS('กรุณาลองใหม่ในภายหลังครับ', voice, { rate });
  const fallback = await tts.synthesize().catch(() => null);
  return {
    audio: fallback?.audio ? Buffer.from(await fallback.audio.arrayBuffer()) : null,
    wordBoundaries: fallback?.subtitle || [],
    spokenText: cleanText,
  };
}

// ffmpeg-static only ships ffmpeg, so measure duration by parsing its stderr
function measureAudioDurationMs(filePath) {
  return new Promise((resolve) => {
    execFile(ffmpegPath, ['-i', filePath, '-f', 'null', '-'], (err, _stdout, stderr) => {
      const log = String(stderr);
      const match = log.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
      if (match) {
        const h = parseFloat(match[1]);
        const m = parseFloat(match[2]);
        const s = parseFloat(match[3]);
        return resolve(Math.round((h * 3600 + m * 60 + s) * 1000));
      }
      if (err && log && !match) return resolve(0);
      resolve(0);
    });
  });
}

// Edge-TTS sometimes emits sentinel boundaries after speech ends (offset 0 or
// non-monotonic). Filter them out and keep the real word timeline.
function cleanBoundaries(wordBoundaries) {
  const usable = [];
  let lastOffset = -1n;
  for (const wb of wordBoundaries || []) {
    const offset = BigInt(wb.offset || 0);
    const duration = BigInt(wb.duration || 0);
    if (duration <= 0n) continue;
    if (offset < lastOffset) continue;
    lastOffset = offset;
    usable.push(wb);
  }
  return usable;
}

/**
 * Build subtitles grouped into readable lines from word boundaries.
 * Groups words until ~20 Thai chars, after a pause gap (>350ms) or sentence end.
 */
function buildSRTFromBoundaries(wordBoundaries, chunkMaxChars = 20, maxDurationMs = 0) {
  const usable = cleanBoundaries(wordBoundaries);
  if (usable.length === 0) return '';

  const cues = [];
  let acc = [];
  let accText = '';
  let accStart = null;
  let accEnd = null;
  const gapNs = BigInt(350 * 1e7); // 350ms in 100ns units
  const sentenceEnd = /[!?。！？]$/;

  const flush = () => {
    if (acc.length === 0) return;
    cues.push({ start: accStart, end: accEnd, text: accText.trim() });
    acc = [];
    accText = '';
    accStart = null;
    accEnd = null;
  };

  let forEachTarget = usable;
  if (!Array.isArray(forEachTarget)) forEachTarget = [];
  for (const wb of forEachTarget) {
    const offset = BigInt(wb.offset || 0);
    const duration = BigInt(wb.duration || 0);
    const end = offset + duration;

    if (accStart !== null) {
      const gap = offset - accEnd;
      if (gap > gapNs || accText.length >= chunkMaxChars) flush();
    }
    if (accStart === null) accStart = offset;
    accEnd = end;

    acc.push(wb);
    accText += (wb.text || '') + ' ';
    if (sentenceEnd.test(accText)) flush();
  }
  flush();

  const nsToTime = (ns) => {
    let totalMs = typeof ns === 'bigint' ? Number(ns / 10000n) : Number(ns) / 10000;
    if (maxDurationMs > 0 && totalMs > maxDurationMs) totalMs = maxDurationMs;
    const ms = totalMs % 1000;
    const totalSeconds = Math.floor(totalMs / 1000);
    const s = totalSeconds % 60;
    const m = Math.floor(totalSeconds / 60) % 60;
    const h = Math.floor(totalSeconds / 3600);
    const pad = (n, l = 2) => String(n).padStart(l, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
  };

  return cues
    .map((c, i) => `${i + 1}\n${nsToTime(c.start)} --> ${nsToTime(c.end)}\n${c.text}\n`)
    .join('\n');
}

async function generateThaiVoiceoverFile({ videoId, text, voice = DEFAULT_THAI_VOICE, rate = '+0%' }) {
  ensureVoiceoverDir();

  const { audio, wordBoundaries, spokenText } = await synthThaiSpeech(text, { voice, rate });
  if (!audio) throw new Error('No audio returned from TTS. Check internet connection or text content.');

  const audioPath = path.join(VOICEOVER_DIR, `${videoId}.mp3`);
  fs.writeFileSync(audioPath, audio);

  let audioDurationMs = 0;
  const usable = cleanBoundaries(wordBoundaries);
  if (usable.length > 0) {
    audioDurationMs = Math.round(
      Number(
        usable.reduce((max, wb) => {
          const end = BigInt(wb.offset || 0) + BigInt(wb.duration || 0);
          return end > max ? end : max;
        }, 0n) / 10000n
      )
    );
  }
  if (audioDurationMs <= 0) audioDurationMs = await measureAudioDurationMs(audioPath);

  const subtitlePath = path.join(VOICEOVER_DIR, `${videoId}.srt`);
  fs.writeFileSync(subtitlePath, buildSRTFromBoundaries(wordBoundaries, 20, audioDurationMs), 'utf8');

  return {
    audioPath,
    subtitlePath,
    audioDurationMs,
    spokenText,
    subtitleEntries: wordBoundaries.length,
  };
}

module.exports = {
  VOICEOVER_DIR,
  THAI_VOICES,
  DEFAULT_THAI_VOICE,
  getThaiVoices,
  cleanScriptForTTS,
  cleanBoundaries,
  buildSRTFromBoundaries,
  generateThaiVoiceoverFile,
  synthThaiSpeech,
  measureAudioDurationMs,
};