require('dotenv').config();

module.exports = {
  redisUrl: process.env.REDIS_URL,
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://localhost',
  queueName: process.env.QUEUE_NAME || 'task_queue'
};
