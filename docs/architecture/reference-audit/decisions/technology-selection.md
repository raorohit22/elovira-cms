# Technology Selection & Rationalization Matrix

**Document ID:** ADR-REC-002  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This document presents the official technology stack selections for Project Elovira, providing comprehensive technical justifications and evaluating considered alternatives.

---

## 2. Technology Stack Selection Matrix

| Subsystem | Selected Technology | Chosen Version | Considered Alternatives | Technical Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Monorepo Package Manager** | **pnpm** | `>= 9.0.0` | npm, yarn, bun | Hard-linked content-addressable store saves gigabytes of disk space; strict dependency isolation prevents phantom dependencies. |
| **Frontend Framework** | **React** | `^19.2.8` | React 18, Vue 3, Svelte 5 | Retains reference UI compatibility; native support for async actions, transitions, and optimistic updates. |
| **Frontend Bundler** | **Vite** | `^8.3.0` | Webpack, Turbopack, Rspack | Ultra-fast native ESM dev server with HMR; native `@tailwindcss/vite` integration; zero-config build performance. |
| **Frontend Routing** | **react-router-dom** | `^6.28.0` / `^7.0.0` | `@tanstack/react-router` | **Mandated by User:** Eliminates fragile 5,262-line auto-generated code manifest; industry-standard stable nested layouts and data loaders. |
| **Frontend Styling** | **Tailwind CSS** | `^4.3.3` | Tailwind v3, CSS Modules, Styled Components | High-performance `@theme` CSS variable tokens; matches reference UI aesthetics; zero JS runtime overhead. |
| **Data Visualization** | **Apache ECharts** | `^6.1.0` | Chart.js, Recharts, D3.js | **Mandated by User:** Retains the advanced charting library in `src/components/charts` (`AreaChart`, `BarChart`, `DonutChart`, `LineChart`) with light/dark CSS tokens. |
| **UI Primitives** | **Radix UI** | `^1.7.0` | Headless UI, Ariakit, MUI | Unstyled, fully accessible (WAI-ARIA), keyboard-navigable primitives wrapped cleanly in `@elovira/ui`. |
| **Client Form Management**| **React Hook Form** + **Zod** | `^7.54.0` / `^3.24.0`| Formik, Yup | Minimal re-renders through uncontrolled refs; compile-time type inference from shared `@elovira/contracts` Zod schemas. |
| **Server State Caching** | **TanStack Query** | `^5.62.0` | SWR, Redux Toolkit Query | Auto-refetching, tenant-scoped query key invalidation, window focus synchronization, and mutation rollback support. |
| **Backend Framework** | **NestJS** | `^10.4.0` | Express bare, Fastify, AdonisJS | Modular Monolith standard; native dependency injection; structured pipeline (Middleware, Guards, Interceptors, Filters). |
| **Relational Database** | **PostgreSQL** | `17 / 18` | MySQL, MongoDB, CockroachDB | Industry standard for healthcare; Native Row-Level Security (RLS); JSONB support for clinical forms; ACID compliance. |
| **Database Access** | **pg Pool + Kysely** | `pg ^8.23.1` | Prisma, TypeORM, Raw SQL | Preserves the high-performance dual-pool architecture and PgBouncer safety of the reference, while adding type-safe SQL query generation. |
| **In-Memory Cache & Bus** | **Redis** | `7.x` | Memcached, RabbitMQ | Key-value caching, Pub/Sub domain events, distributed locking (`SET NX PX`), and BullMQ queue backing store. |
| **Queue / Asynchronous Jobs**| **BullMQ** | `^5.34.0` | RabbitMQ, Celery, SQS | Native Redis-backed job queue with retries, exponential backoffs, concurrency throttles, and Dead Letter Queues. |

---

## 3. Rejected Technologies & Technical Justification

1. **Microservices Architecture:** Rejected due to premature complexity, lack of ACID transactional consistency across clinical workflows, and high operational maintenance.
2. **Prisma ORM:** Evaluated and rejected for the core persistence layer due to significant overhead on high-throughput bulk queries, difficulty in managing dynamic PostgreSQL RLS session variables (`app.current_tenant_id`) in PgBouncer transaction-pooling mode, and engine binary dependencies.
3. **Redux / Global State Bloat:** Rejected for domain data. All server data will be managed strictly by TanStack Query, restricting local client state (Zustand) to UI shell toggles (sidebar, dark mode).
