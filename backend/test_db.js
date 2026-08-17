const { newDb } = require('pg-mem');
const fs = require('fs');
const path = require('path');

const db = newDb({ autoCreateForeignKeyIndices: true });
const { Pool } = db.adapters.createPg();
const pool = new Pool();

async function run() {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
  for (const f of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, f), 'utf8');
    await pool.query(sql);
  }

  // Insert products
  await pool.query(
    `INSERT INTO products (platform, external_id, name, price, commission_rate, sales_count, raw_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (platform, external_id)
     DO UPDATE SET name = EXCLUDED.name`,
    ['tiktok', 'tt_100001', 'Vitamin C Serum', 299, 12.5, 15200, JSON.stringify({})]
  );

  const res = await pool.query('SELECT * FROM products');
  console.log('Successfully inserted & retrieved product:', res.rows[0].name);
}

run().catch(console.error);
