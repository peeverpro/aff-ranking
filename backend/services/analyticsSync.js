const pool = require('../config/db');

async function syncPostMetrics(post) {
  if (post.status === 'draft_ready') return;

  // Mock API call to TikTok/Shopee
  const mockViews = Math.floor(Math.random() * 5000) + 100;
  const mockClicks = Math.floor(mockViews * (Math.random() * 0.1 + 0.01));
  const mockConversions = Math.floor(mockClicks * (Math.random() * 0.05 + 0.005));

  await pool.query(
    `UPDATE posts SET views = views + $1, clicks = clicks + $2, conversions = conversions + $3, last_synced_at = NOW() WHERE id = $4`,
    [mockViews, mockClicks, mockConversions, post.id]
  );
}

async function runAnalyticsSync() {
  const { rows } = await pool.query("SELECT id, status FROM posts WHERE status = 'posted'");
  let synced = 0;
  for (const post of rows) {
    await syncPostMetrics(post);
    synced++;
  }
  return synced;
}

module.exports = { runAnalyticsSync };
