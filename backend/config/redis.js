const Redis = require('ioredis');
const RedisMock = require('ioredis-mock');
require('dotenv').config();

let redisClient;

try {
  redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: 1,
    retryStrategy: () => null, // don't reconnect continuously if down
    lazyConnect: true,
  });

  redisClient.connect().catch(() => {
    console.log('[Redis] Real Redis not available, using in-memory mock.');
    redisClient = new RedisMock();
  });
} catch {
  redisClient = new RedisMock();
}

redisClient.on('error', () => {
  // Silent fallback
});

module.exports = redisClient;
