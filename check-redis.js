const Redis = require('ioredis');
const config = require('./config');

async function checkRedis() {
  const redis = new Redis(config.redisUrl);
  
  console.log('=== Checking Redis Storage ===\n');
  
  const keys = await redis.keys('task:*');
  console.log(`Found ${keys.length} tasks in Redis:\n`);
  
  for (const key of keys) {
    const data = await redis.get(key);
    const result = JSON.parse(data);
    console.log(`${key}:`);
    console.log(`  Type: ${result.type}`);
    console.log(`  Worker: ${result.workerId}`);
    console.log(`  Status: ${result.status}`);
    console.log(`  Processed At: ${result.processedAt}`);
    console.log(`  Result: ${result.result}\n`);
  }
  
  await redis.quit();
  process.exit(0);
}

checkRedis().catch(console.error);
