import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';

console.log('Starting BullMQ Task Worker...');

// 1. Initialize connection to Valkey/Redis
const valkeyConnection = new IORedis({
  host: process.env.VALKEY_HOST || '127.0.0.1',
  port: Number(process.env.VALKEY_PORT) || 6379,
  maxRetriesPerRequest: null,
});

// 2. Helper to simulate an asynchronous processing delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 3. Initialize the worker process
const taskWorker = new Worker(
  'task-queue',
  async (job: Job) => {
    console.log(`\n[Worker] Processing Job ID: ${job.id} (${job.name})`);
    
    // Simulate multi-step processing with progress reporting
    console.log('[Worker] Phase 1: Ingesting payload...');
    await job.updateProgress(25);
    await delay(1000);

    console.log('[Worker] Phase 2: Simulating system audit...');
    await job.updateProgress(50);
    await delay(1000);

    console.log('[Worker] Phase 3: Executing database sync...');
    await job.updateProgress(75);
    console.log(`[Worker] Job Payload:`, job.data);
    await delay(1000);

    await job.updateProgress(100);
    console.log(`[Worker] Job ${job.id} completed successfully!\n`);

    return {
      status: 'completed',
      processedAt: new Date().toISOString(),
    };
  },
  {
    connection: valkeyConnection,
    concurrency: 5, // Process up to 5 jobs concurrently
  }
);

// 4. Attach lifecycle listeners for observability
taskWorker.on('completed', (job) => {
  console.log(`[Success] Job ${job?.id} has been resolved.`);
});

taskWorker.on('failed', (job, err) => {
  console.error(`[Error] Job ${job?.id} failed with error: ${err.message}`);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down worker gracefully...');
  await taskWorker.close();
});
