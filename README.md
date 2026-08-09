# Backend & Systems Engineering Lab 🧪

A laboratory for prototyping distributed systems concepts, asynchronous architectures, caching layers, and microservice patterns.

## 📂 Repository Structure

- [`/backend-lab`](./backend-lab) — Prototyping decoupled task queues using Fastify, Valkey/Redis, and BullMQ task workers.

---

## ⚡ Current Lab: Decoupled Message Queues

In high-throughput systems, exposing slow backend tasks (like LLM generations, report building, or third-party webhooks) directly inside HTTP request-response cycles blocks the event loop and degrades platform performance.

This lab implements a decoupled, event-driven pattern:
1. **API Gateway (Fastify)**: Receives HTTP payloads and instantly returns a `202 Accepted` with a Job ID, offloading the task.
2. **Message Broker (Valkey / Redis)**: Acts as the state management and message transportation layer.
3. **Queue System (BullMQ)**: Manages job status, retries, and worker allocations.
4. **Task Processor (Worker)**: An isolated process that consumes and processes queued tasks asynchronously.
