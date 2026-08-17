require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const redis = require('./config/redis');
const tiktokCollector = require('./collectors/tiktokCollector');
const shopeeCollector = require('./collectors/shopeeCollector');
const { saveProducts } = require('./services/saveProducts');
const { runRanking } = require('./services/rankingEngine');
const { postVideo } = require('./services/postingService');
const { runAnalyticsSync } = require('./services/analyticsSync');
const { buildPrompt } = require('./services/promptBuilder');
const { generateClip, extendClip } = require('./services/geminiVideoService');
const { assembleVideo } = require('./services/videoAssembler');
const {
  logAiUsage,
  getAiUsageSummary,
  seedInitialAiUsageIfEmpty,
} = require('./services/aiUsageTracker');

const app = express();
const PORT = process.env.PORT || 4000;

let videoQueue = null;
try {
  const { Queue } = require('bullmq');
  videoQueue = new Queue('video-generation', {
    connection: {
      host: new URL(process.env.REDIS_URL || 'redis://localhost:6379').hostname,
      port: parseInt(new URL(process.env.REDIS_URL || 'redis://localhost:6379').port) || 6379,
    },
  });
} catch {
  // Queue fallback
}

// Fallback async video job processor
async function processVideoJob({ productId, videoId }) {
  setImmediate(async () => {
    try {
      await pool.query("UPDATE videos SET status = 'processing' WHERE id = $1", [videoId]);
      const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
      if (rows.length === 0) return;
      const product = rows[0];

      const prompts = buildPrompt(product);
      const clipPaths = [];

      // Log prompt generation usage
      await logAiUsage({
        operation: 'prompt_generation',
        model: 'gemini-2.5-flash',
        promptTokens: Math.floor(Math.random() * 300) + 400,
        completionTokens: Math.floor(Math.random() * 200) + 250,
        contextName: `Hook & CTA Prompts for ${product.name.slice(0, 40)}`,
        status: 'success',
      });

      const firstClip = await generateClip(prompts[0].prompt, productId, 0);
      clipPaths.push(firstClip);

      for (let i = 1; i < prompts.length; i++) {
        const extended = await extendClip(clipPaths[i - 1], prompts[i].prompt, productId, i);
        clipPaths.push(extended);
      }

      // Log video generation usage
      await logAiUsage({
        operation: 'video_generation',
        model: 'veo-3.1',
        promptTokens: Math.floor(Math.random() * 200) + 300,
        completionTokens: 150,
        contextName: `Veo 3.1 9:16 Render: ${product.name.slice(0, 40)}`,
        status: 'success',
      });

      const outputPath = await assembleVideo(clipPaths, product);

      await pool.query(
        "UPDATE videos SET status = 'completed', file_path = $1 WHERE id = $2",
        [outputPath, videoId]
      );
    } catch (err) {
      console.error('[Video Gen Error]', err.message);
      await pool.query("UPDATE videos SET status = 'failed' WHERE id = $1", [videoId]);
    }
  });
}

app.use(cors());
app.use(express.json());
app.use('/storage', express.static(path.join(__dirname, 'storage')));

app.get('/health', async (_req, res) => {
  const status = { server: 'ok', postgres: 'ok', redis: 'ok' };
  try {
    await pool.query('SELECT 1');
  } catch {
    status.postgres = 'fail';
  }
  try {
    await redis.ping();
  } catch {
    status.redis = 'fail';
  }

  const ok = status.postgres === 'ok' && status.redis === 'ok';
  res.status(ok ? 200 : 503).json(status);
});

app.post('/api/collect', async (_req, res) => {
  const results = await Promise.allSettled([
    tiktokCollector.fetchProducts(),
    shopeeCollector.fetchProducts(),
  ]);

  const summary = { tiktok: null, shopee: null, totals: { success: 0, failed: 0 } };
  const allProducts = [];

  const labels = ['tiktok', 'shopee'];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      allProducts.push(...r.value);
      summary[labels[i]] = { fetched: r.value.length, status: 'ok' };
    } else {
      summary[labels[i]] = { fetched: 0, status: 'error', error: r.reason?.message };
    }
  });

  if (allProducts.length > 0) {
    const saved = await saveProducts(allProducts);
    summary.totals = saved;
  }

  res.json(summary);
});

app.post('/api/rank', async (_req, res) => {
  try {
    const count = await runRanking();
    res.json({ ranked: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/rankings', async (req, res) => {
  const platform = req.query.platform || 'all';
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);

  let query = `
    SELECT p.id AS product_id, p.id, r.rank_position, r.score, p.name, p.platform,
           p.commission_rate, p.sales_count, p.price
    FROM rankings r
    JOIN products p ON r.product_id = p.id
  `;
  const params = [];

  if (platform !== 'all') {
    params.push(platform);
    query += ` WHERE p.platform = $${params.length}`;
  }

  params.push(limit);
  query += ` ORDER BY r.rank_position ASC LIMIT $${params.length}`;

  try {
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/storage/videos', express.static(path.join(__dirname, 'storage', 'videos')));
app.use('/storage/stock_videos', express.static(path.join(__dirname, 'storage', 'stock_videos')));

const { generateVeoScriptAndPrompt, renderVeoVideo } = require('./services/geminiVideoService');

// Step 1 -> 2: Draft Script & Veo Prompt using AI
app.post('/api/videos/draft-script', async (req, res) => {
  let { productId, productName, name, platform, price } = req.body || {};

  try {
    let product = null;

    if (productId) {
      const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
      if (rows.length > 0) product = rows[0];
    }

    if (!product && (productName || name)) {
      const pName = productName || name;
      const { rows } = await pool.query('SELECT * FROM products WHERE name ILIKE $1 LIMIT 1', [`%${pName}%`]);
      if (rows.length > 0) product = rows[0];
    }

    if (!product) {
      const { rows } = await pool.query('SELECT * FROM products ORDER BY id ASC LIMIT 1');
      if (rows.length > 0) {
        product = rows[0];
      } else {
        product = {
          id: 1,
          name: productName || name || 'Vitamin C Serum 30ml',
          platform: platform || 'tiktok',
          price: price || '299',
          image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800',
        };
      }
    }

    const scriptData = await generateVeoScriptAndPrompt(product);

    const { rows: vRows } = await pool.query(
      `INSERT INTO videos (product_id, status, script_text, veo_prompt, caption, hashtags, created_at, updated_at)
       VALUES ($1, 'draft_script', $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [product.id, scriptData.scriptText, scriptData.veoPrompt, scriptData.caption, scriptData.hashtags]
    );

    res.json({
      ...vRows[0],
      product_name: product.name,
      platform: product.platform,
      price: product.price,
      image_url: product.image_url,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 2: Edit Script / Veo Prompt
app.patch('/api/videos/:id/script', async (req, res) => {
  const { id } = req.params;
  const { scriptText, veoPrompt, caption, hashtags } = req.body;

  try {
    const { rows } = await pool.query(
      `UPDATE videos 
       SET script_text = COALESCE($1, script_text),
           veo_prompt = COALESCE($2, veo_prompt),
           caption = COALESCE($3, caption),
           hashtags = COALESCE($4, hashtags),
           updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [scriptText, veoPrompt, caption, hashtags, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Video not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 3 -> 4: User Approves Prompt -> Call Google Veo 3.1 & Save to Library
app.post('/api/videos/:id/approve-to-veo', async (req, res) => {
  const { id } = req.params;

  try {
    const { rows: vRows } = await pool.query(
      `SELECT v.*, p.name AS product_name, p.platform, p.price, p.image_url
       FROM videos v JOIN products p ON v.product_id = p.id
       WHERE v.id = $1`,
      [id]
    );
    if (vRows.length === 0) return res.status(404).json({ error: 'Video not found' });
    const video = vRows[0];

    await pool.query("UPDATE videos SET status = 'generating', updated_at = NOW() WHERE id = $1", [id]);

    const renderResult = await renderVeoVideo({
      videoId: id,
      prompt: video.veo_prompt || `Commercial 9:16 vertical video of ${video.product_name}`,
      product: { name: video.product_name, platform: video.platform, price: video.price },
    });

    const { rows: updated } = await pool.query(
      `UPDATE videos 
       SET status = 'in_library', file_path = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [renderResult.filePath, id]
    );

    res.json({
      ...updated[0],
      product_name: video.product_name,
      platform: video.platform,
      price: video.price,
      image_url: video.image_url,
    });
  } catch (err) {
    await pool.query("UPDATE videos SET status = 'draft_script' WHERE id = $1", [id]);
    res.status(500).json({ error: err.message });
  }
});

// Step 4 & 5: Video Library & List
app.get('/api/videos', async (req, res) => {
  const status = req.query.status || 'all';
  let query = `
    SELECT v.id, v.product_id, v.status, v.file_path, v.script_text, v.veo_prompt, v.caption, v.hashtags,
           v.thumbnail_url, v.created_at, v.updated_at,
           p.name AS product_name, p.platform, p.price, p.image_url, p.commission_rate
    FROM videos v
    JOIN products p ON v.product_id = p.id
  `;
  const params = [];

  if (status !== 'all') {
    params.push(status);
    query += ` WHERE v.status = $${params.length}`;
  }

  query += ' ORDER BY v.created_at DESC';

  try {
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 5: Delete Video from Library
app.delete('/api/videos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query('SELECT file_path FROM videos WHERE id = $1', [id]);
    if (rows.length > 0 && rows[0].file_path) {
      try {
        if (fs.existsSync(rows[0].file_path)) fs.unlinkSync(rows[0].file_path);
      } catch {}
    }
    await pool.query('DELETE FROM posts WHERE video_id = $1', [id]);
    await pool.query('DELETE FROM videos WHERE id = $1', [id]);
    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 6: Update Pre-Post Caption & Hashtags
app.patch('/api/videos/:id/caption', async (req, res) => {
  const { id } = req.params;
  const { caption, hashtags } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE videos 
       SET caption = COALESCE($1, caption),
           hashtags = COALESCE($2, hashtags),
           updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [caption, hashtags, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Video not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 7: Final Approve & Post
app.post('/api/videos/:id/approve-post', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows: vRows } = await pool.query(
      `SELECT v.*, p.platform, p.name AS product_name
       FROM videos v JOIN products p ON v.product_id = p.id
       WHERE v.id = $1`,
      [id]
    );
    if (vRows.length === 0) return res.status(404).json({ error: 'Video not found' });
    const video = vRows[0];

    await pool.query("UPDATE videos SET status = 'posted', updated_at = NOW() WHERE id = $1", [id]);

    const { rows: postRows } = await pool.query(
      `INSERT INTO posts (video_id, platform, status, posted_at, views, clicks, conversions, result)
       VALUES ($1, $2, 'posted', NOW(), 0, 0, 0, $3)
       RETURNING *`,
      [id, video.platform, JSON.stringify({ message: 'Posted via Video Studio', caption: video.caption })]
    );

    res.json({ success: true, status: 'posted', post: postRows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Legacy backward-compatibility endpoints
app.post('/api/videos/generate', async (req, res) => {
  const { product_id } = req.body;
  if (!product_id) return res.status(400).json({ error: 'product_id is required' });

  try {
    const { rows: prods } = await pool.query('SELECT * FROM products WHERE id = $1', [product_id]);
    if (prods.length === 0) return res.status(404).json({ error: 'Product not found' });
    const product = prods[0];

    const scriptData = await generateVeoScriptAndPrompt(product);
    const { rows: vRows } = await pool.query(
      `INSERT INTO videos (product_id, status, script_text, veo_prompt, caption, hashtags, created_at, updated_at)
       VALUES ($1, 'draft_script', $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [product_id, scriptData.scriptText, scriptData.veoPrompt, scriptData.caption, scriptData.hashtags]
    );

    res.json({ video_id: vRows[0].id, status: 'draft_script', script: scriptData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/videos/:id/review', async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  const newStatus = action === 'approve' ? 'approved' : 'rejected';
  try {
    const { rowCount } = await pool.query('UPDATE videos SET status = $1 WHERE id = $2', [newStatus, id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Video not found' });
    res.json({ id: parseInt(id), status: newStatus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/videos/:id/post', async (req, res) => {
  try {
    const result = await postVideo(parseInt(req.params.id));
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/analytics/sync', async (_req, res) => {
  try {
    const count = await runAnalyticsSync();
    res.json({ synced: count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analytics/summary', async (_req, res) => {
  try {
    const { rows: allPosts } = await pool.query('SELECT * FROM posts');
    
    let total_views = 0;
    let total_clicks = 0;
    let total_conversions = 0;
    const trendMap = {};

    for (const p of allPosts) {
      const v = parseInt(p.views) || 0;
      const c = parseInt(p.clicks) || 0;
      const cv = parseInt(p.conversions) || 0;
      total_views += v;
      total_clicks += c;
      total_conversions += cv;

      const dateStr = p.posted_at ? new Date(p.posted_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      if (!trendMap[dateStr]) {
        trendMap[dateStr] = { date: dateStr, views: 0, clicks: 0, conversions: 0 };
      }
      trendMap[dateStr].views += v;
      trendMap[dateStr].clicks += c;
      trendMap[dateStr].conversions += cv;
    }

    const { rows: topProducts } = await pool.query(`
      SELECT p.id, p.name, p.platform, 
             SUM(po.views) as views, 
             SUM(po.clicks) as clicks, 
             SUM(po.conversions) as conversions
      FROM products p
      JOIN videos v ON p.id = v.product_id
      JOIN posts po ON v.id = po.video_id
      GROUP BY p.id, p.name, p.platform
      ORDER BY conversions DESC, views DESC
      LIMIT 5
    `);

    const trend = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      totals: {
        total_posts: allPosts.length,
        total_views,
        total_clicks,
        total_conversions,
      },
      topProducts: topProducts.map((p) => ({
        ...p,
        views: parseInt(p.views) || 0,
        clicks: parseInt(p.clicks) || 0,
        conversions: parseInt(p.conversions) || 0,
      })),
      trend,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Database query error' });
  }
});

app.get('/api/ai/usage', async (_req, res) => {
  try {
    const summary = await getAiUsageSummary();
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const { runGeminiInference, generateProductScript } = require('./services/geminiAiService');
const { runOpenCodeInference, generateProductScriptOpenCode } = require('./services/openCodeService');
const { clearMockAiLogs } = require('./services/aiUsageTracker');

app.post('/api/ai/generate', async (req, res) => {
  const {
    prompt,
    product_name,
    platform = 'tiktok',
    price = '',
    provider = 'gemini',
    model = 'gemini-3.5-flash',
  } = req.body;

  try {
    let result;
    if (provider === 'opencode' || model.toLowerCase().includes('opencode')) {
      if (product_name) {
        result = await generateProductScriptOpenCode({
          productName: product_name,
          platform,
          price,
          model: model || 'opencode-default',
        });
      } else {
        result = await runOpenCodeInference({
          prompt: prompt || 'คิดแคปชั่นโปรโมทสินค้า affiliate ปังๆ 1 ประโยค',
          model: model || 'opencode-default',
          operation: 'prompt_generation',
          contextName: (prompt || 'Custom Prompt').slice(0, 40),
        });
      }
    } else {
      if (product_name) {
        result = await generateProductScript({ productName: product_name, platform, price });
      } else {
        result = await runGeminiInference({
          prompt: prompt || 'คิดแคปชั่นโปรโมทสินค้า affiliate ปังๆ 1 ประโยค',
          model: model || 'gemini-3.5-flash',
          operation: 'prompt_generation',
          contextName: (prompt || 'Custom Prompt').slice(0, 40),
        });
      }
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI Generation failed' });
  }
});

app.post('/api/ai/usage/clear', async (_req, res) => {
  try {
    await clearMockAiLogs();
    res.json({ success: true, message: 'All mock logs cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/usage/simulate', async (req, res) => {
  const { operation = 'prompt_generation', model = 'gemini-3.5-flash', context_name = 'Test AI Script Generation' } = req.body;
  try {
    const pTokens = Math.floor(Math.random() * 400) + 350;
    const cTokens = Math.floor(Math.random() * 250) + 200;
    const log = await logAiUsage({
      operation,
      model,
      promptTokens: pTokens,
      completionTokens: cTokens,
      contextName: context_name,
      status: 'success',
    });
    res.json({ success: true, log });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const multer = require('multer');
const {
  getStockVideos,
  addStockVideo,
  deleteStockVideo,
  seedInitialStockVideosIfEmpty,
} = require('./services/stockVideoService');

const stockStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(__dirname, 'storage', 'stock_videos');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp4';
    cb(null, `upload_${Date.now()}${ext}`);
  },
});
const uploadStock = multer({ storage: stockStorage, limits: { fileSize: 50 * 1024 * 1024 } });

app.get('/api/stock-videos', async (req, res) => {
  const { category = 'all', search = '' } = req.query;
  try {
    const list = await getStockVideos({ category, search });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/stock-videos/upload', uploadStock.single('video'), async (req, res) => {
  try {
    const { title, category = 'showcase', duration = '5', tags = '' } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Video file required' });

    const newStock = await addStockVideo({
      title: title || req.file.originalname,
      category,
      durationSeconds: parseFloat(duration) || 5.0,
      filePath: req.file.path,
      tags,
      source: 'upload',
    });
    res.json(newStock);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/stock-videos', async (req, res) => {
  try {
    const { title, category = 'showcase', duration = 5, file_path, thumbnail_url = '', tags = '', source = 'curated' } = req.body;
    if (!title || !file_path) return res.status(400).json({ error: 'title and file_path required' });

    const newStock = await addStockVideo({
      title,
      category,
      durationSeconds: parseFloat(duration) || 5.0,
      filePath: file_path,
      thumbnailUrl: thumbnail_url,
      tags,
      source,
    });
    res.json(newStock);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/stock-videos/:id', async (req, res) => {
  try {
    const result = await deleteStockVideo(parseInt(req.params.id));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function autoSeedIfEmpty() {
  try {
    const { rows } = await pool.query('SELECT COUNT(*) FROM products');
    if (parseInt(rows[0].count) === 0) {
      console.log('[Auto-Seed] Seeding sample products, rankings & initial posts...');
      const tt = await tiktokCollector.fetchProducts();
      const sp = await shopeeCollector.fetchProducts();
      await saveProducts([...tt, ...sp]);
      await runRanking();

      // Seed a few sample videos & posts so graphs/reviews have data immediately
      const { rows: prods } = await pool.query('SELECT id, name, platform, price FROM products LIMIT 4');
      const now = Date.now();
      
      for (let i = 0; i < prods.length; i++) {
        const p = prods[i];
        const status = i === 0 ? 'posted' : i === 1 ? 'approved' : 'completed';
        const { rows: vRows } = await pool.query(
          `INSERT INTO videos (product_id, status, file_path) VALUES ($1, $2, $3) RETURNING id`,
          [p.id, status, path.join(__dirname, 'storage', 'videos', `${p.id}.mp4`)]
        );
        const vId = vRows[0].id;
        
        if (i < 3) {
          const views = (i + 1) * 1250;
          const clicks = Math.floor(views * 0.08);
          const conversions = Math.floor(clicks * 0.12);
          const postDate = new Date(now - (3 - i) * 86400000 * 2).toISOString();
          await pool.query(
            `INSERT INTO posts (video_id, platform, status, posted_at, views, clicks, conversions, result)
             VALUES ($1, $2, 'posted', $3, $4, $5, $6, $7)`,
            [vId, p.platform, postDate, views, clicks, conversions, JSON.stringify({ message: 'Auto-seeded post' })]
          );
        }
      }
      console.log('[Auto-Seed] Ready! All demo data initialized.');
    }

    // Seed stock video library if empty
    await seedInitialStockVideosIfEmpty();
  } catch (err) {
    console.warn('[Auto-Seed note]:', err.message);
  }
}

app.listen(PORT, async () => {
  console.log(`Backend running on :${PORT}`);
  await autoSeedIfEmpty();
});
