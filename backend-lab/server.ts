import fastify from 'fastify';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const server = fastify({ logger: true });

// 1. Initialize Valkey/Redis connection configuration
const valkeyConnection = new IORedis({
  host: process.env.VALKEY_HOST || '127.0.0.1',
  port: Number(process.env.VALKEY_PORT) || 6379,
  maxRetriesPerRequest: null, // Required by BullMQ
});

// 2. Set up the BullMQ queue
const taskQueue = new Queue('task-queue', {
  connection: valkeyConnection,
});

// 3. Define schema for route body validation
const postJobSchema = {
  body: {
    type: 'object',
    required: ['taskName', 'payload'],
    properties: {
      taskName: { type: 'string' },
      payload: { type: 'object' },
    },
  },
};

// 4. Expose the asynchronous job ingestion endpoint
server.post('/jobs', { schema: postJobSchema }, async (request, reply) => {
  const { taskName, payload } = request.body as {
    taskName: string;
    payload: Record<string, any>;
  };

  try {
    // Enqueue the job into BullMQ
    const job = await taskQueue.add(taskName, payload, {
      attempts: 3, // Automatically retry 3 times on failure
      backoff: {
        type: 'exponential',
        delay: 1000, // Wait 1s, then 2s, then 4s...
      },
    });

    server.log.info(`Enqueued job: ${job.id}`);

    // Return 202 Accepted representing async offloading
    return reply.status(202).send({
      success: true,
      message: 'Job successfully enqueued.',
      jobId: job.id,
      queueName: job.queueName,
    });
  } catch (error) {
    server.log.error(error, 'Failed to enqueue job');
    return reply.status(500).send({
      success: false,
      message: 'Failed to queue the task.',
    });
  }
});

// Start the server
const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3000;
    await server.listen({ port, host: '0.0.0.0' });
    server.log.info(`API Gateway active on port ${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
