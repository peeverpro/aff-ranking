const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

const STOCK_DIR = path.join(__dirname, '..', 'storage', 'stock_videos');

function ensureStockDir() {
  if (!fs.existsSync(STOCK_DIR)) {
    fs.mkdirSync(STOCK_DIR, { recursive: true });
  }
}

async function getStockVideos({ category = 'all', search = '' } = {}) {
  let query = 'SELECT * FROM stock_videos WHERE 1=1';
  const params = [];

  if (category && category !== 'all') {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }

  if (search) {
    params.push(`%${search}%`);
    query += ` AND (title ILIKE $${params.length} OR tags ILIKE $${params.length})`;
  }

  query += ' ORDER BY created_at DESC';

  const { rows } = await pool.query(query, params);
  return rows;
}

async function addStockVideo({
  title,
  category = 'showcase',
  durationSeconds = 5.0,
  aspectRatio = '9:16',
  filePath,
  thumbnailUrl = '',
  tags = '',
  source = 'upload',
}) {
  const { rows } = await pool.query(
    `INSERT INTO stock_videos 
     (title, category, duration_seconds, aspect_ratio, file_path, thumbnail_url, tags, source, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     RETURNING *`,
    [title, category, durationSeconds, aspectRatio, filePath, thumbnailUrl, tags, source]
  );
  return rows[0];
}

async function deleteStockVideo(id) {
  const { rows } = await pool.query('SELECT file_path FROM stock_videos WHERE id = $1', [id]);
  if (rows.length > 0 && rows[0].file_path) {
    try {
      if (fs.existsSync(rows[0].file_path)) {
        fs.unlinkSync(rows[0].file_path);
      }
    } catch {}
  }
  await pool.query('DELETE FROM stock_videos WHERE id = $1', [id]);
  return { success: true };
}

async function seedInitialStockVideosIfEmpty() {
  ensureStockDir();
  try {
    const { rows } = await pool.query('SELECT COUNT(*) FROM stock_videos');
    if (parseInt(rows[0].count) === 0) {
      console.log('[Auto-Seed] Seeding curated stock video footage library...');

      const samples = [
        {
          title: 'Shocked Face & Stop Scrolling Hook',
          category: 'hook',
          duration: 3.2,
          tags: 'hook, viral, reaction, stop_scroll',
          filename: 'hook_shocked_reaction.mp4',
          thumb: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Phone Screen Fast Scroll & Notification',
          category: 'hook',
          duration: 2.8,
          tags: 'hook, tiktok, smartphone, trending',
          filename: 'hook_phone_scroll.mp4',
          thumb: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Serum Dropper Glow & Texture Close-up',
          category: 'beauty',
          duration: 5.5,
          tags: 'skincare, serum, dropper, glowing_skin',
          filename: 'beauty_serum_dropper.mp4',
          thumb: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Cosmetic Cream Swatch on Soft Skin',
          category: 'beauty',
          duration: 4.8,
          tags: 'beauty, cream, moisture, aesthetic',
          filename: 'beauty_cream_swatch.mp4',
          thumb: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Wireless Earbuds Unboxing & LED Pulse',
          category: 'tech',
          duration: 6.0,
          tags: 'gadget, earbuds, audio, unboxing, rgb',
          filename: 'tech_earbuds_unboxing.mp4',
          thumb: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Mechanical Keyboard RGB Clicky Typing',
          category: 'tech',
          duration: 5.2,
          tags: 'keyboard, asmr, gaming, rgb, typing',
          filename: 'tech_keyboard_typing.mp4',
          thumb: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Minimalist Aesthetic Package Unboxing',
          category: 'lifestyle',
          duration: 5.0,
          tags: 'lifestyle, unboxing, parcel, satisfaction',
          filename: 'lifestyle_unboxing_box.mp4',
          thumb: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Pointing to Yellow Basket (Bottom Left)',
          category: 'outro_cta',
          duration: 4.0,
          tags: 'cta, yellow_basket, tiktok_shop, discount',
          filename: 'cta_yellow_basket_pointer.mp4',
          thumb: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&auto=format&fit=crop&q=60',
        },
        {
          title: 'Bio Link Tap & Checkout Animation',
          category: 'outro_cta',
          duration: 3.5,
          tags: 'cta, bio_link, shopee, checkout, buy_now',
          filename: 'cta_bio_link_tap.mp4',
          thumb: 'https://images.unsplash.com/photo-1556742049-0a67e55722c0?w=500&auto=format&fit=crop&q=60',
        },
      ];

      for (const item of samples) {
        const filePath = path.join(STOCK_DIR, item.filename);
        if (!fs.existsSync(filePath)) {
          fs.writeFileSync(filePath, Buffer.alloc(2048, 0));
        }

        await pool.query(
          `INSERT INTO stock_videos 
           (title, category, duration_seconds, aspect_ratio, file_path, thumbnail_url, tags, source, created_at)
           VALUES ($1, $2, $3, '9:16', $4, $5, $6, 'curated', NOW())`,
          [item.title, item.category, item.duration, filePath, item.thumb, item.tags]
        );
      }

      console.log('[Auto-Seed] Stock video assets initialized successfully!');
    }
  } catch (err) {
    console.warn('[Stock Video Seed Warning]', err.message);
  }
}

module.exports = {
  getStockVideos,
  addStockVideo,
  deleteStockVideo,
  seedInitialStockVideosIfEmpty,
};
