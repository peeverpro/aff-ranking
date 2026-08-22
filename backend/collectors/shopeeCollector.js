const crypto = require('crypto');

const SHOPEE_APP_ID = process.env.SHOPEE_APP_ID;
const SHOPEE_APP_SECRET = process.env.SHOPEE_APP_SECRET;

const SHOPEE_AFFILIATE_API = 'https://open-api.affiliate.shopee.co.th/graphql';

// Shopee Affiliate Open API (GraphQL)
// Auth: HMAC-SHA256 signature using app_secret over payload
// Content-Type: application/json
async function fetchProducts() {
  if (!SHOPEE_APP_ID || !SHOPEE_APP_SECRET) {
    console.warn('[shopeeCollector] Missing SHOPEE_APP_ID / SHOPEE_APP_SECRET — skip collect');
    return [];
  }

  const query = `{
    productOfferList(
      listType: 0
      sortType: 2
      limit: 50
    ) {
      nodes {
        itemId
        productName
        price
        commissionRate
        sales
      }
    }
  }`;
  const payload = JSON.stringify({ query });
  const signature = crypto.createHmac('sha256', SHOPEE_APP_SECRET).update(payload).digest('hex');
  const res = await fetch(SHOPEE_AFFILIATE_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `SHA256 Credential=${SHOPEE_APP_ID},Signature=${signature}`,
    },
    body: payload,
  });
  const data = await res.json();
  if (!res.ok || data.errors) {
    throw new Error(`Shopee API ${res.status}: ${JSON.stringify(data)}`);
  }

  const products = (data?.data?.productOfferList?.nodes || []).map((p) => ({
    platform: 'shopee',
    external_id: String(p.itemId),
    name: p.productName,
    price: p.price,
    commission_rate: p.commissionRate,
    sales_count: p.sales,
    raw_data: p,
  }));
  return products;
}

module.exports = { fetchProducts };
