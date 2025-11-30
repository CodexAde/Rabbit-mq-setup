const amqp = require('amqplib');
const config = require('./config');

let connection;
let channel;

async function connect() {
  connection = await amqp.connect(config.rabbitmqUrl);
  channel = await connection.createChannel();
  await channel.assertQueue(config.queueName, { durable: true });
}

async function sendTask(taskData) {
  const message = JSON.stringify(taskData);
  channel.sendToQueue(config.queueName, Buffer.from(message), {
    persistent: true
  });
  console.log(`[PRODUCER] Sent task: ${taskData.id} - ${taskData.type}`);
}

async function close() {
  await channel.close();
  await connection.close();
}

module.exports = { connect, sendTask, close };
