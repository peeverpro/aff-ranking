const RedisMock = require('ioredis-mock');
const { Queue, Worker } = require('bullmq');

const connection = new RedisMock();

async function test() {
  const queue = new Queue('test-queue', { connection });
  await queue.add('job1', { foo: 'bar' });
  console.log('BullMQ job added with RedisMock!');
}

test().catch(err => console.log('BullMQ error with mock:', err.message));
