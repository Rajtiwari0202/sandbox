# Decoupled Message Queue Prototype 📥

This lab demonstrates an asynchronous, decoupled task queue processing architecture built using **Fastify**, **Valkey (Redis)**, and **BullMQ**.

## 🚀 Setup & Execution

### Prerequisites
Make sure you have a Valkey or Redis server running locally:
```bash
# Start Valkey/Redis on default port 6379
docker run -d -p 6379:6379 valkey/valkey:latest
```

### Installation
Install the required dependencies inside this directory:
```bash
npm install
```

### Running the API Gateway
The API Gateway exposes HTTP endpoints and enqueues jobs to Valkey:
```bash
npm run dev:server
```
*App is active on `http://localhost:3000`*

### Running the Task Worker
The worker is a standalone daemon process that pulls jobs off the queue and processes them asynchronously:
```bash
npm run dev:worker
```

---

## ⚡ Verifying the System

Send an ingestion payload to the API Gateway using `curl`:
```bash
curl -X POST http://localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -d '{"taskName": "buildReport", "payload": {"userId": 1024, "format": "pdf"}}'
```

### Expected Output:
1. **HTTP Response (Immediate)**:
   ```json
   {
     "success": true,
     "message": "Job successfully enqueued.",
     "jobId": "1",
     "queueName": "task-queue"
   }
   ```
2. **Worker Logs (Asynchronous Progress)**:
   ```text
   [Worker] Processing Job ID: 1 (buildReport)
   [Worker] Phase 1: Ingesting payload...
   [Worker] Phase 2: Simulating system audit...
   [Worker] Phase 3: Executing database sync...
   [Worker] Job Payload: { userId: 1024, format: 'pdf' }
   [Worker] Job 1 completed successfully!
   ```
