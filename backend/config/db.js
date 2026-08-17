const { Pool: PgPool } = require('pg');
const { newDb } = require('pg-mem');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let activePool = null;
let isInMemory = false;

function createInMemoryPool() {
  console.log('[DB] Initializing in-memory PostgreSQL fallback (pg-mem)...');
  const db = newDb({ autoCreateForeignKeyIndices: true });
  const { Pool } = db.adapters.createPg();
  const memPool = new Pool();

  // Run all migrations
  try {
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    if (fs.existsSync(migrationsDir)) {
      const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
      for (const file of files) {
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        memPool.query(sql);
      }
      console.log('[DB] Applied all migrations to in-memory PostgreSQL.');
    }
  } catch (err) {
    console.error('[DB] Migration error on in-memory DB:', err.message);
  }

  return memPool;
}

// Check if PostgreSQL is available synchronously or on first query
const realPool = new PgPool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 1500,
});

realPool.on('error', (err) => {
  // Silent fallback instead of process.exit
  if (!isInMemory) {
    console.warn('[DB] Real PostgreSQL error. Switching to in-memory mode.');
  }
});

// Smart proxy wrapper that delegates to realPool or fallback memPool
const smartPool = {
  async query(...args) {
    if (isInMemory) {
      return activePool.query(...args);
    }
    try {
      return await realPool.query(...args);
    } catch (err) {
      if (err.code === 'ECONNREFUSED' || err.message.includes('ECONNREFUSED') || !activePool) {
        if (!isInMemory) {
          isInMemory = true;
          activePool = createInMemoryPool();
        }
        return activePool.query(...args);
      }
      throw err;
    }
  },
  async connect() {
    if (isInMemory) {
      return activePool.connect();
    }
    try {
      return await realPool.connect();
    } catch (err) {
      if (!isInMemory) {
        isInMemory = true;
        activePool = createInMemoryPool();
      }
      return activePool.connect();
    }
  },
  async end() {
    if (activePool) await activePool.end();
    try {
      await realPool.end();
    } catch {}
  },
  on(...args) {
    return realPool.on(...args);
  },
};

module.exports = smartPool;
