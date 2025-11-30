const producer = require('./producer');
const { createWorker } = require('./worker');

async function runDemo() {
  console.log('=== RabbitMQ Demo Started ===\n');
  
  const workers = [];
  for (let i = 1; i <= 3; i++) {
    const worker = await createWorker(i);
    workers.push(worker);
  }
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await producer.connect();
  
  const tasks = [
    { id: 'task-11111111', type: 'image-processing', processingTime: 1500 },
    { id: 'task-2', type: 'email-sending', processingTime: 1000 },
    { id: 'task-3', type: 'data-analysis', processingTime: 2000 },
    { id: 'task-4', type: 'video-encoding', processingTime: 2500 },
    { id: 'task-5', type: 'report-generation', processingTime: 1800 },
    { id: 'task-6', type: 'image-processing', processingTime: 1200 },
    { id: 'task-7', type: 'email-sending', processingTime: 900 },
    { id: 'task-8', type: 'data-analysis', processingTime: 1600 }
  ];
  
  for (const task of tasks) {
    await producer.sendTask(task);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n[DEMO] All tasks sent to queue. Workers are processing...\n');
  
  await new Promise(resolve => setTimeout(resolve, 15000));
  
  console.log('\n=== Demo Completed ===');
  console.log('Check Redis for results using:');
  console.log('redis-cli -u YOUR_REDIS_URL');
  console.log('KEYS task:*');
  console.log('GET task:task-1');
  
  await producer.close();
  for (const worker of workers) {
    await worker.close();
  }
  
  process.exit(0);
}

runDemo().catch(console.error);
