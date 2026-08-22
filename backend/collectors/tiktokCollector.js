const crypto = require('crypto');

const TIKTOK_APP_KEY = process.env.TIKTOK_APP_KEY;
const TIKTOK_APP_SECRET = process.env.TIKTOK_APP_SECRET;
const TIKTOK_ACCESS_TOKEN = process.env.TIKTOK_ACCESS_TOKEN;

// TikTok Shop Affiliate Open API
// Endpoint: https://open-api.tiktokglobalshop.com/api/product/search
// Auth: app_key + access_token + HMAC-SHA256 sign
async function fetchProducts() {
  if (!TIKTOK_APP_KEY || !TIKTOK_APP_SECRET || !TIKTOK_ACCESS_TOKEN) {
    console.warn('[tiktokCollector] Missing TIKTOK_APP_KEY / TIKTOK_APP_SECRET / TIKTOK_ACCESS_TOKEN — skip collect');
    return [];
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const path = '/api/product/search';
  const params = { app_key: TIKTOK_APP_KEY, timestamp, access_token: TIKTOK_ACCESS_TOKEN };
  const sign = generateSign(path, params, TIKTOK_APP_SECRET);
  const url = `https://open-api.tiktokglobalshop.com${path}?${new URLSearchParams({ ...params, sign })}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page_size: 50 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`TikTok API ${res.status}: ${JSON.stringify(data)}`);

  const products = (data?.data?.products || []).map((p) => ({
    platform: 'tiktok',
    external_id: p.id,
    name: p.title,
    price: parseFloat(p.price?.sale_price ?? p.price),
    commission_rate: p.commission_rate,
    sales_count: p.sales?.total_sold,
    raw_data: p,
  }));
  return products;
}

function generateSign(path, params, secret) {
  const sortedKeys = Object.keys(params).sort();
  const baseString = path + sortedKeys.map((k) => `${k}${params[k]}`).join('');
  return crypto.createHmac('sha256', secret).update(baseString).digest('hex');
}

module.exports = { fetchProducts };
