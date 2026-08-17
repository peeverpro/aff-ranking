const crypto = require('crypto');

const SHOPEE_APP_ID = process.env.SHOPEE_APP_ID;
const SHOPEE_APP_SECRET = process.env.SHOPEE_APP_SECRET;

const SHOPEE_AFFILIATE_API = 'https://open-api.affiliate.shopee.co.th/graphql';

// TODO: Replace mock with real Shopee Affiliate Open API call
// Auth: HMAC-SHA256 signature using app_secret over payload
// Content-Type: application/json (GraphQL query)
async function fetchProducts() {
  // --- MOCK DATA (remove when integrating real API) ---
  const mockProducts = [
    {
      itemId: 'sp_200001',
      productName: 'Korean Sunscreen SPF50+ 50ml',
      price: 359,
      commissionRate: 10.0,
      sales: 22000,
    },
    {
      itemId: 'sp_200002',
      productName: 'Mechanical Keyboard RGB 65%',
      price: 1290,
      commissionRate: 6.5,
      sales: 9800,
    },
    {
      itemId: 'sp_200003',
      productName: 'Yoga Mat 6mm Non-Slip',
      price: 399,
      commissionRate: 12.0,
      sales: 18500,
    },
    {
      itemId: 'sp_200004',
      productName: 'Air Purifier HEPA Filter',
      price: 2490,
      commissionRate: 5.0,
      sales: 3100,
    },
    {
      itemId: 'sp_200005',
      productName: 'Stainless Steel Tumbler 600ml',
      price: 299,
      commissionRate: 14.0,
      sales: 41000,
    },
  ];

  // --- Real API call (uncomment when credentials ready) ---
  // const query = `{
  //   productOfferList(
  //     listType: 0
  //     sortType: 2
  //     limit: 50
  //   ) {
  //     nodes {
  //       itemId
  //       productName
  //       price
  //       commissionRate
  //       sales
  //     }
  //   }
  // }`;
  // const payload = JSON.stringify({ query });
  // const signature = crypto.createHmac('sha256', SHOPEE_APP_SECRET).update(payload).digest('hex');
  // const res = await fetch(SHOPEE_AFFILIATE_API, {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //     'Authorization': `SHA256 Credential=${SHOPEE_APP_ID},Signature=${signature}`,
  //   },
  //   body: payload,
  // });
  // const data = await res.json();
  // const mockProducts = data.data.productOfferList.nodes;

  return mockProducts.map((p) => ({
    platform: 'shopee',
    external_id: String(p.itemId),
    name: p.productName,
    price: p.price,
    commission_rate: p.commissionRate,
    sales_count: p.sales,
    raw_data: p,
  }));
}

module.exports = { fetchProducts };
