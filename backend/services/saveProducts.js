const pool = require('../config/db');

async function saveProducts(products) {
  let success = 0;
  let failed = 0;

  for (const p of products) {
    try {
      await pool.query(
        `INSERT INTO products (platform, external_id, name, price, commission_rate, sales_count, raw_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (platform, external_id)
         DO UPDATE SET
           name = EXCLUDED.name,
           price = EXCLUDED.price,
           commission_rate = EXCLUDED.commission_rate,
           sales_count = EXCLUDED.sales_count,
           raw_data = EXCLUDED.raw_data`,
        [p.platform, p.external_id, p.name, p.price, p.commission_rate, p.sales_count, JSON.stringify(p.raw_data)]
      );
      success++;
    } catch (err) {
      console.error(`Failed to save product ${p.external_id}:`, err.message);
      failed++;
    }
  }

  return { success, failed };
}

module.exports = { saveProducts };
