require('dotenv').config();
const { Worker } = require('bullmq');
const pool = require('../config/db');
const { buildPrompt } = require('../services/promptBuilder');
const { generateClip, extendClip } = require('../services/geminiVideoService');
const { assembleVideo } = require('../services/videoAssembler');

const connection = {
  host: new URL(process.env.REDIS_URL || 'redis://localhost:6379').hostname,
  port: parseInt(new URL(process.env.REDIS_URL || 'redis://localhost:6379').port) || 6379,
};

const worker = new Worker(
  'video-generation',
  async (job) => {
    const { productId, videoId } = job.data;
    console.log(`[video-worker] Starting job for product ${productId}`);

    await pool.query("UPDATE videos SET status = 'processing' WHERE id = $1", [videoId]);

    try {
      const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
      if (rows.length === 0) throw new Error(`Product ${productId} not found`);
      const product = rows[0];

      const prompts = await buildPrompt(product);
      const clipPaths = [];

      const firstClip = await generateClip(prompts[0].prompt, productId, 0);
      clipPaths.push(firstClip);

      for (let i = 1; i < prompts.length; i++) {
        const extended = await extendClip(clipPaths[i - 1], prompts[i].prompt, productId, i);
        clipPaths.push(extended);
      }

      const outputPath = await assembleVideo(clipPaths, product);

      await pool.query(
        "UPDATE videos SET status = 'completed', file_path = $1 WHERE id = $2",
        [outputPath, videoId]
      );

      console.log(`[video-worker] Completed: ${outputPath}`);
      return { videoId, outputPath };
    } catch (err) {
      await pool.query(
        "UPDATE videos SET status = 'failed' WHERE id = $1",
        [videoId]
      );
      throw err;
    }
  },
  { connection, concurrency: 1 }
);

worker.on('failed', (job, err) => {
  console.error(`[video-worker] Job ${job?.id} failed:`, err.message);
});

worker.on('completed', (job) => {
  console.log(`[video-worker] Job ${job.id} completed`);
});

console.log('Video worker started');
