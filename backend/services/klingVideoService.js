const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env'), override: false });

const KLING_BASE_URL = (process.env.KLING_API_BASE_URL || 'https://api.klingai.com').replace(/\/$/, '');
const STORAGE_DIR = path.join(__dirname, '..', 'storage', 'videos');
const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 60;

function getApiKey() {
  const apiKey = String(process.env.KLING_API_KEY || '').trim();
  if (!apiKey) throw new Error('KLING_API_KEY is not set in backend/.env');
  return apiKey;
}

function ensureStorageDir() {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

async function klingRequest(endpoint, options = {}) {
  const response = await fetch(`${KLING_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const body = await response.text();
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    data = { raw: body };
  }

  if (!response.ok || (data.code !== undefined && data.code !== 0)) {
    const message = data.message || data.msg || `HTTP ${response.status}`;
    throw new Error(`Kling API error: ${message}`);
  }

  return data;
}

function scenePrompt(project, scene) {
  return [
    `Create a vertical commercial product video for ${project.product_name || 'the product'}.`,
    `Scene ${scene.shot || ''}: ${scene.scene || ''}`,
    `Camera: ${scene.camera || 'cinematic commercial camera movement'}`,
    `Product action: ${scene.productAction || 'show the product clearly'}`,
    scene.textOverlay ? `On-screen concept: ${scene.textOverlay}` : '',
    'Keep the product appearance consistent, realistic, premium, and suitable for TikTok Shop.',
  ].filter(Boolean).join('\n');
}

async function createSceneTask(project, scene) {
  const response = await klingRequest('/v1/videos/text2video', {
    method: 'POST',
    body: JSON.stringify({
      model_name: process.env.KLING_MODEL || 'kling-v1',
      prompt: scenePrompt(project, scene),
      negative_prompt: 'blurry, distorted product, duplicate objects, unreadable text, watermark, logo distortion',
      mode: process.env.KLING_MODE || 'std',
      duration: String(process.env.KLING_DURATION_SECONDS || '5'),
      aspect_ratio: '9:16',
    }),
  });

  const taskId = response.data?.task_id || response.task_id;
  if (!taskId) throw new Error('Kling did not return a task id');
  return taskId;
}

async function waitForTask(taskId) {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    const response = await klingRequest(`/v1/videos/text2video/${encodeURIComponent(taskId)}`);
    const task = response.data || response;
    const status = task.task_status || task.status;

    if (status === 'succeed' || status === 'completed' || status === 'success') {
      const video = task.task_result?.videos?.[0] || task.videos?.[0];
      if (!video?.url) throw new Error(`Kling task ${taskId} completed without a video URL`);
      return video.url;
    }

    if (status === 'failed' || status === 'error') {
      throw new Error(task.task_status_msg || task.message || `Kling task ${taskId} failed`);
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error(`Kling task ${taskId} timed out`);
}

async function downloadVideo(url, outputPath) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to download Kling video (HTTP ${response.status})`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 4096) throw new Error('Kling returned an invalid video file');
  fs.writeFileSync(outputPath, buffer);
}

async function generateStoryboardVideos(project) {
  ensureStorageDir();
  const scenes = Array.isArray(project.storyboard) ? project.storyboard : [];
  if (!scenes.length) throw new Error('Storyboard has no scenes');

  const clips = [];
  for (const scene of scenes) {
    const shot = Number(scene.shot) || clips.length + 1;
    const taskId = await createSceneTask(project, scene);
    const remoteUrl = await waitForTask(taskId);
    const fileName = `kling_storyboard_${project.id}_${shot}.mp4`;
    const outputPath = path.join(STORAGE_DIR, fileName);
    await downloadVideo(remoteUrl, outputPath);
    clips.push({ shot, taskId, fileName, url: `/storage/videos/${fileName}` });
  }

  return clips;
}

module.exports = { generateStoryboardVideos };
