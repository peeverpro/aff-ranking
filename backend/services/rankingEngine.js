const pool = require('../config/db');

function calculateScore(product, minSales, maxSales) {
  const commissionWeight = product.performance_score !== undefined ? 0.3 : 0.4;
  const salesWeight = product.performance_score !== undefined ? 0.3 : 0.4;
  const freshnessWeight = product.performance_score !== undefined ? 0.15 : 0.2;
  const performanceWeight = product.performance_score !== undefined ? 0.25 : 0;

  const commissionScore = Math.min(parseFloat(product.commission_rate), 100);

  let salesScore = 0;
  if (maxSales > minSales) {
    salesScore = ((product.sales_count - minSales) / (maxSales - minSales)) * 100;
  }

  const ageMs = Date.now() - new Date(product.created_at).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  const freshnessScore = Math.max(0, 100 - ageDays * 2);

  const perfScore = product.performance_score || 0;

  return (
    commissionScore * commissionWeight +
    salesScore * salesWeight +
    freshnessScore * freshnessWeight +
    perfScore * performanceWeight
  );
}

async function runRanking() {
  const { rows: products } = await pool.query(`
    SELECT p.id, p.commission_rate, p.sales_count, p.created_at,
           SUM(po.views) as total_views, 
           SUM(po.conversions) as total_conversions
    FROM products p
    LEFT JOIN videos v ON p.id = v.product_id
    LEFT JOIN posts po ON v.id = po.video_id
    GROUP BY p.id, p.commission_rate, p.sales_count, p.created_at
  `);

  if (products.length === 0) return 0;

  const salesValues = products.map((p) => p.sales_count);
  const minSales = Math.min(...salesValues);
  const maxSales = Math.max(...salesValues);

  // Calculate & normalize performance score (0-100)
  for (const p of products) {
    const views = parseFloat(p.total_views) || 0;
    const convs = parseFloat(p.total_conversions) || 0;
    p.raw_perf = views > 0 ? (convs / views) * 10000 : 0;
  }

  const perfValues = products.map((p) => p.raw_perf);
  const maxPerf = Math.max(...perfValues, 1);

  const scored = products
    .map((p) => {
      p.performance_score = (p.raw_perf / maxPerf) * 100;
      return {
        product_id: p.id,
        score: parseFloat(calculateScore(p, minSales, maxSales).toFixed(4)),
      };
    })
    .sort((a, b) => b.score - a.score);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM rankings');

    const rankedAt = new Date().toISOString();
    for (let i = 0; i < scored.length; i++) {
      await client.query(
        'INSERT INTO rankings (product_id, score, rank_position, ranked_at) VALUES ($1, $2, $3, $4)',
        [scored[i].product_id, scored[i].score, i + 1, rankedAt]
      );
    }

    await client.query('COMMIT');
    return scored.length;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { calculateScore, runRanking };
