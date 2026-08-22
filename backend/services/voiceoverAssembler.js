const { execFile } = require('child_process');
const ffmpegPath = require('ffmpeg-static');
const fs = require('fs');
const path = require('path');
const { getSetting } = require('./settingsService');

const VIDEO_DIR = path.join(__dirname, '..', 'storage', 'videos');
const VOICE_DIR = path.join(__dirname, '..', 'storage', 'voiceover');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Escape text for use as a drawtext value inside an ffmpeg filter option
function escapeFilterText(s) {
  return String(s)
    .replace(/([\\':,])/g, '\\$1')
    .replace(/%/g, '\\%')
    .replace(/;/g, '\\;');
}

// Strip emoji / pictograph characters that ffmpeg drawtext cannot render (tofu boxes)
function stripEmoji(s) {
  return String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '');
}

function fontPrefix() {
  const font = thaiFontFile();
  return font ? `fontfile='${font}':` : '';
}

// Best available Thai-capable font on this machine (collons escaped for filter)
function thaiFontFile() {
  const candidates = [
    'C:/Windows/Fonts/tahoma.ttf',
    'C:/Windows/Fonts/NotoSansThai-Regular.ttf',
    'C:/Windows/Fonts/LeelawadeeUI.ttf',
    'C:/Windows/Fonts/arial.ttf',
  ];
  for (const c of candidates) {
    const native = c.replace(/\//g, path.sep);
    if (fs.existsSync(native)) return c.replace(/:/g, '\\:');
  }
  return null;
}

function probeDuration(filePath) {
  const ffprobe = (ffmpegPath || 'ffprobe').replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1');
  return new Promise((resolve) => {
    execFile(ffprobe, ['-v', 'quiet', '-show_entries', 'format=duration', '-of', 'json', filePath], (err, stdout) => {
      if (err) return resolve(0);
      try {
        resolve(parseFloat(JSON.parse(stdout).format.duration) || 0);
      } catch {
        resolve(0);
      }
    });
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile(ffmpegPath, args, { cwd: path.join(__dirname, '..') }, (err, _stdout, stderr) => {
      if (err) {
        const msg = String(stderr)
          .split(/\r?\n/)
          .filter((l) => /[Ee]rror|nvalid|util/i.test(l))
          .slice(0, 4)
          .join(' | ');
        reject(new Error(msg || err.message));
      } else {
        resolve(String(stderr));
      }
    });
  });
}

function isRealVideo(samplePath) {
  try {
    return fs.statSync(samplePath).size > 4096;
  } catch {
    return false;
  }
}

/**
 * Render a ready-to-post 9:16 video with the Thai voiceover audio + word-synced
 * burned subtitles.
 *
 * @param {object} opts
 * @param {number} opts.videoId
 * @param {object} opts.product { name, price, platform }
 * @param {string} opts.audioPath     mp3 produced by TTS
 * @param {string} opts.subtitlePath  .srt produced by TTS
 * @param {string} [opts.baseVideoPath] optional real Veo/stock clip used as footage
 * @param {string} [opts.productImagePath] optional product image used as Ken Burns footage
 * @param {string} [opts.gradientStart] top color for the gradient background (#hex)
 * @param {string} [opts.gradientEnd] bottom color for the gradient background (#hex)
 * @param {number} [opts.audioDurationMs] known speech length (used to size bg video)
 * @param {number} [opts.tailMs]      extra time after the speech ends (default 400ms)
 */
async function renderVoiceoverVideo({
  videoId,
  product,
  audioPath,
  subtitlePath,
  baseVideoPath,
  productImagePath,
  gradientStart,
  gradientEnd,
  audioDurationMs = 0,
  tailMs = 400,
}) {
  ensureDir(VIDEO_DIR);
  ensureDir(VOICE_DIR);

  const ctaText = (await getSetting('video.ctaText')) || 'กดลิงก์ในไบโอ 🛒';

  const audioDurationSec = (audioDurationMs || (await probeDuration(audioPath)) * 1000 || 6000) / 1000;
  const totalSec = Math.ceil(audioDurationSec + tailMs / 1000);

  const finalPath = path.join(VIDEO_DIR, `${videoId}.mp4`);

  // Preserve any existing real clip as _base before overwriting the deliverable
  if (isRealVideo(finalPath) && finalPath !== baseVideoPath) {
    fs.copyFileSync(finalPath, path.join(VIDEO_DIR, `${videoId}_base.mp4`));
  }

  let baseSource = baseVideoPath && isRealVideo(baseVideoPath) ? baseVideoPath : null;
  // If the base footage IS the deliverable file, assemble from a copy instead to
  // avoid ffmpeg reading and writing the same file at once.
  if (baseSource && baseSource === finalPath) {
    const baseCopy = path.join(VIDEO_DIR, `${videoId}_base.mp4`);
    fs.copyFileSync(finalPath, baseCopy);
    baseSource = baseCopy;
  }
  const imageSource =
    !baseSource && productImagePath && fs.existsSync(productImagePath) ? productImagePath : null;
  const font = thaiFontFile();

  // Build the video filter chain (comma-chained, single input label [vsrc])
  const chains = [];
  if (baseSource) {
    chains.push('[0:v]scale=1080:1920:force_original_aspect_ratio=increase,');
    chains.push('crop=1080:1920');
  } else {
    chains.push('[0:v]');
    if (imageSource) {
      // Product image as cinematic background with slow Ken Burns zoom
      chains.push('scale=1080:1920:force_original_aspect_ratio=increase,');
      chains.push('crop=1080:1920,');
      chains.push("zoompan=z='min(1+0.00035*on,1.18)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,");
      chains.push('format=yuv420p,');
      chains.push('drawbox=x=0:y=ih*0.58:w=iw:h=ih*0.42:color=black@0.5:t=fill,');
    }
    if (font) {
      chains.push(
        `drawtext=fontfile='${font}':text='${escapeFilterText(stripEmoji(product.name || 'รีวิวสินค้า'))}':fontsize=58:fontcolor=white:borderw=4:bordercolor=0x000000@0.8:x=(w-text_w)/2:y=250:shadowcolor=black@0.6:shadowx=2:shadowy=2,`
      );
    }
    chains.push(
      `drawtext=${fontPrefix()}text='฿${escapeFilterText(stripEmoji(product.price || ''))}':fontsize=76:fontcolor=yellow:borderw=4:bordercolor=black:x=(w-text_w)/2:y=420:shadowcolor=black@0.6:shadowx=2:shadowy=2,`
    );
    chains.push(
      `drawtext=${fontPrefix()}text='${escapeFilterText(stripEmoji(ctaText))}':fontsize=52:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=h-260:shadowcolor=black@0.6:shadowx=2:shadowy=2,`
    );
  }

  // Append the output label directly to the last element (a leading comma here is
  // invalid filtergraph syntax and makes ffmpeg report "Filter not found").
  const lastIdx = chains.length - 1;
  chains[lastIdx] = chains[lastIdx].endsWith(',') ? chains[lastIdx].slice(0, -1) + '[vsrc]' : chains[lastIdx] + '[vsrc]';

  const args = ['-y', '-loglevel', 'error'];

  if (baseSource) {
    const baseDur = await probeDuration(baseSource);
    const loops = Math.max(1, Math.ceil(totalSec / Math.max(baseDur, 0.5)));
    args.push('-stream_loop', String(loops), '-i', baseSource);
  } else if (imageSource) {
    args.push('-loop', '1', '-framerate', '30', '-i', imageSource);
  } else {
    const g0 = String(gradientStart || '#1e0a3c').replace('#', '0x');
    const g1 = String(gradientEnd || '#0d1b2e').replace('#', '0x');
    args.push(
      '-f', 'lavfi', '-i',
      `gradients=s=1080x1920:c0=${g0}:c1=${g1}:d=${totalSec}:x0=0:y0=0:x1=0:y1=1920`
    );
  }

  args.push('-i', audioPath);
  args.push('-filter_complex', chains.join(''));
  args.push('-map', '[vsrc]', '-map', '1:a');
  args.push('-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k');
  args.push('-t', String(totalSec), '-movflags', '+faststart');
  args.push(finalPath);

  await runFfmpeg(args);

  return {
    filePath: finalPath,
    fileName: `${videoId}.mp4`,
    duration: totalSec,
  };
}

module.exports = {
  renderVoiceoverVideo,
  probeDuration,
  isRealVideo,
  escapeFilterText,
  thaiFontFile,
  stripEmoji,
};