const amqp = require('amqplib');
const Redis = require('ioredis');
const config = require('./config');

async function createWorker(workerId) {
  const connection = await amqp.connect(config.rabbitmqUrl);
  const channel = await connection.createChannel();
  const redis = new Redis(config.redisUrl);
  
  await channel.assertQueue(config.queueName, { durable: true });
  channel.prefetch(1);
  
  console.log(`[WORKER ${workerId}] Waiting for tasks...`);
  
  channel.consume(config.queueName, async (msg) => {
    if (msg !== null) {
      const task = JSON.parse(msg.content.toString());
      console.log(`[WORKER ${workerId}] Processing task: ${task.id} - ${task.type}`);
      
      await new Promise(resolve => setTimeout(resolve, task.processingTime || 2000));
      
      const result = {
        taskId: task.id,
        workerId: workerId,
        type: task.type,
        status: 'completed',
        processedAt: new Date().toISOString(),
        result: `Processed ${task.type} task successfully`
      };
      
      await redis.set(`task:${task.id}`, JSON.stringify(result), 'EX', 3600);
      
      console.log(`[WORKER ${workerId}] Completed task: ${task.id}`);
      channel.ack(msg);
    }
  });
  
  return {
    close: async () => {
      await channel.close();
      await connection.close();
      await redis.quit();
    }
  };
}

module.exports = { createWorker };
