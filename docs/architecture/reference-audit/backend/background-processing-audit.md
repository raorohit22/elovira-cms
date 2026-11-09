# Backend Background Processing & Asynchronous Architecture Audit (`backend`)

**Document ID:** AUD-BE-004  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

Enterprise healthcare platforms require reliable asynchronous execution to handle non-blocking workflows: sending appointment SMS reminders, processing lab analyzer batch feeds, generating heavy analytical financial snapshots, and dispatching outbox domain events.

This audit evaluates the background processing architecture implemented in the backend reference across Redis, BullMQ, scheduled cron tasks, and the transactional outbox pattern.

---

## 2. Infrastructure & Queue Architecture

* **Redis Engine:** Powered by Redis 7 (`ioredis` v5.4.1), providing:
  * Distributed caching.
  * In-memory pub/sub message brokers (`EventsModule`).
  * Distributed mutex locks and presence leases (`CollaborationModule`).
  * Backing store for asynchronous job queues (`JobsModule`).
* **Queue Strategy:** Uses BullMQ / Redis queues configured with:
  * Persistent job retries with exponential backoff.
  * Concurrency throttles per queue to prevent database connection starvation.
  * Dead Letter Queues (DLQ) for capturing and alerting on failed jobs.

---

## 3. Asynchronous Execution Workflows

### A. Transactional Outbox Pattern (`OutboxModule`)
Implemented under `src/modules/outbox/`:
* **Problem Solved:** Prevents dual-write inconsistencies between PostgreSQL database mutations and Redis event publishing.
* **Mechanism:**
  1. Business mutations and corresponding domain events are written to the database within the *same* database transaction (`INSERT INTO outbox_events (...)`).
  2. A dedicated asynchronous outbox poller/worker reads pending events (`status = 'PENDING'`), publishes them to the Redis bus or external webhooks, and marks them `DELIVERED`.
  3. Guarantees **at-least-once delivery** of critical healthcare events (e.g. `patient.registered`, `invoice.settled`).

### B. Heavy Analytical Query Offloading (`reporting` / `analytics`)
* Heavy reports (e.g. Monthly Hospital Bed Occupancy Trends, TPA Insurance Aging Ledger) are not calculated synchronously on incoming HTTP requests.
* Instead, the controller enqueues a report generation job and returns `HTTP 202 Accepted` with a job ticket ID.
* A background worker compiles the report, caches the compiled JSON/Parquet payload in S3/MinIO, and delivers an in-app notification when ready.

### C. Recurring Scheduled Jobs (Cron Tasks)
* Daily cashier shift reconciliations and midnight ward census calculations (`ward-management`).
* Auto-repeat recurring invoices and subscription renewals (`governance` / `subscription`).
* Automated nightly database backup execution (`scripts/db-backup.ps1`).

---

## 4. Idempotency & Concurrency Governance

* **Distributed Locks (`CollaborationModule`):**
  * Uses Redis `SET key value NX PX milliseconds` with automatic lease renewal to prevent race conditions during concurrent batch stock deductions or room bed reallocations.
* **Idempotency Keys:**
  * Inbound webhook handlers (`WebhooksModule`, `BankingAndPaymentGatewayController`) require unique idempotency keys (`Idempotency-Key` header) to prevent duplicate charges or double invoice settlements on network retries.

---

## 5. Architectural Recommendations for Elovira

1. Standardize all queue processing on **BullMQ** running against the managed Redis 7 cluster.
2. Maintain strict tenant scoping inside background jobs: all job payloads must serialize `tenantId`, and the worker must rehydrate `RequestContext` prior to execution.
3. Establish dedicated health probes (`/health/queues`) monitoring queue depth, active worker counts, and DLQ size.
