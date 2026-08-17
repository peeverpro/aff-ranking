const pool = require('../config/db');

// TODO: Replace mock with real TikTok Content Posting API
// POST https://open-api.tiktokglobalshop.com/api/content/post
// Requires: TIKTOK_ACCESS_TOKEN with content.publish scope
async function postToTikTok(video) {
  // --- Real API call (uncomment when approved) ---
  // const res = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${process.env.TIKTOK_ACCESS_TOKEN}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     post_info: { title: video.product_name, privacy_level: 'PUBLIC_TO_EVERYONE' },
  //     source_info: { source: 'FILE_UPLOAD', video_size: video.file_size },
  //   }),
  // });
  // const data = await res.json();
  // if (data.error?.code) throw new Error(data.error.message);
  // return { status: 'posted', result: data };

  // --- MOCK: fallback to draft_ready (API not approved) ---
  return {
    status: 'draft_ready',
    result: {
      message: 'TikTok Content Posting API not approved yet. Video ready for manual upload.',
      file_path: video.file_path,
      product_name: video.product_name,
    },
  };
}

// TODO: Replace mock with real Shopee content upload
// Shopee does not have a direct video posting API for affiliates
// Fallback: create draft record for manual posting
async function postToShopee(video) {
  // --- Real API call (uncomment if Shopee adds posting API) ---
  // const payload = JSON.stringify({ video_url: video.file_path, title: video.product_name });
  // const signature = crypto.createHmac('sha256', process.env.SHOPEE_APP_SECRET).update(payload).digest('hex');
  // const res = await fetch('https://open-api.affiliate.shopee.co.th/api/v1/content/upload', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `SHA256 Credential=${process.env.SHOPEE_APP_ID},Signature=${signature}`,
  //   },
  //   body: payload,
  // });
  // const data = await res.json();
  // return { status: 'posted', result: data };

  // --- MOCK: fallback to draft_ready ---
  return {
    status: 'draft_ready',
    result: {
      message: 'Shopee posting API not available. Video ready for manual upload.',
      file_path: video.file_path,
      product_name: video.product_name,
    },
  };
}

async function postVideo(videoId) {
  const { rows } = await pool.query(
    `SELECT v.id, v.file_path, v.status, p.name AS product_name, p.platform
     FROM videos v JOIN products p ON v.product_id = p.id
     WHERE v.id = $1`,
    [videoId]
  );

  if (rows.length === 0) throw new Error('Video not found');
  const video = rows[0];

  if (video.status !== 'approved') throw new Error(`Video status is '${video.status}', must be 'approved'`);

  const postFn = video.platform === 'tiktok' ? postToTikTok : postToShopee;
  const { status, result } = await postFn(video);

  await pool.query(
    `INSERT INTO posts (video_id, platform, status, posted_at, result)
     VALUES ($1, $2, $3, NOW(), $4)`,
    [videoId, video.platform, status, JSON.stringify(result)]
  );

  if (status === 'posted') {
    await pool.query("UPDATE videos SET status = 'posted' WHERE id = $1", [videoId]);
  }

  return { video_id: videoId, platform: video.platform, post_status: status, result };
}

module.exports = { postVideo };
