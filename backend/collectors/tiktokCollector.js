const crypto = require('crypto');

const TIKTOK_APP_KEY = process.env.TIKTOK_APP_KEY;
const TIKTOK_APP_SECRET = process.env.TIKTOK_APP_SECRET;
const TIKTOK_ACCESS_TOKEN = process.env.TIKTOK_ACCESS_TOKEN;

// TODO: Replace mock with real TikTok Shop Affiliate API call
// Endpoint: https://open-api.tiktokglobalshop.com/api/product/search
// Auth: app_key + access_token + HMAC-SHA256 sign
async function fetchProducts() {
  // --- MOCK DATA (remove when integrating real API) ---
  const mockProducts = [
    {
      id: 'tt_100001',
      title: 'Vitamin C Serum 30ml',
      price: { sale_price: '299.00' },
      commission_rate: 12.5,
      sales: { total_sold: 15200 },
    },
    {
      id: 'tt_100002',
      title: 'Wireless Earbuds Pro',
      price: { sale_price: '890.00' },
      commission_rate: 8.0,
      sales: { total_sold: 8700 },
    },
    {
      id: 'tt_100003',
      title: 'Phone Case MagSafe Compatible',
      price: { sale_price: '199.00' },
      commission_rate: 15.0,
      sales: { total_sold: 32000 },
    },
    {
      id: 'tt_100004',
      title: 'LED Ring Light 10 inch',
      price: { sale_price: '450.00' },
      commission_rate: 10.0,
      sales: { total_sold: 5600 },
    },
    {
      id: 'tt_100005',
      title: 'Protein Powder Whey 1kg',
      price: { sale_price: '750.00' },
      commission_rate: 7.5,
      sales: { total_sold: 4200 },
    },
  ];

  // --- Real API call (uncomment when credentials ready) ---
  // const timestamp = Math.floor(Date.now() / 1000);
  // const path = '/api/product/search';
  // const params = { app_key: TIKTOK_APP_KEY, timestamp, access_token: TIKTOK_ACCESS_TOKEN };
  // const sign = generateSign(path, params, TIKTOK_APP_SECRET);
  // const url = `https://open-api.tiktokglobalshop.com${path}?${new URLSearchParams({ ...params, sign })}`;
  // const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page_size: 50 }) });
  // const data = await res.json();
  // const mockProducts = data.data.products;

  return mockProducts.map((p) => ({
    platform: 'tiktok',
    external_id: p.id,
    name: p.title,
    price: parseFloat(p.price.sale_price),
    commission_rate: p.commission_rate,
    sales_count: p.sales.total_sold,
    raw_data: p,
  }));
}

function generateSign(path, params, secret) {
  const sortedKeys = Object.keys(params).sort();
  const baseString = path + sortedKeys.map((k) => `${k}${params[k]}`).join('');
  return crypto.createHmac('sha256', secret).update(baseString).digest('hex');
}

module.exports = { fetchProducts };
