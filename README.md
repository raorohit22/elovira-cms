# Elovira — Clinical Management System

[![Monorepo: Turborepo](https://img.shields.io/badge/Monorepo-Turborepo-ef4444.svg)](https://turbo.build/)
[![Package Manager: pnpm](https://img.shields.io/badge/pnpm-11.x-f97316.svg)](https://pnpm.io/)
[![Runtime: Node.js 24 LTS](https://img.shields.io/badge/Node.js-24%20LTS-22c55e.svg)](https://nodejs.org/)
[![Backend: NestJS](https://img.shields.io/badge/Backend-NestJS%2011-e11d48.svg)](https://nestjs.com/)
[![Frontend: React 19 + Vite](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-3b82f6.svg)](https://react.dev/)
[![Database: MySQL 8.4 LTS](https://img.shields.io/badge/Database-MySQL%208.4%20LTS-0284c7.svg)](https://www.mysql.com/)
[![ORM: Prisma](https://img.shields.io/badge/ORM-Prisma%206-6366f1.svg)](https://www.prisma.io/)
[![Queues: BullMQ](https://img.shields.io/badge/Queues-BullMQ%20%2B%20Redis-dc2626.svg)](https://bullmq.io/)

---

## 1. Executive Architecture Summary

Elovira is an enterprise-grade Clinical Management System (CMS) engineered as a **Modular Monolith Monorepo**. It unites clinical encounters, patient records, scheduling, e-prescriptions, diagnostics, and medical billing into a cohesive, high-performance platform maintained for multi-tenant clinical operations over a 10+ year lifecycle.

### Core Architectural Axioms
1. **Modular Monolith over Microservices:** Single deployable backend (`apps/api`) and dedicated background worker (`apps/worker`) eliminating distributed latency, network partitions, and dual-write anomalies while preserving strict domain boundaries.
2. **Platform vs. Business Modules:** Platform capabilities (Authentication, Multi-tenancy, RBAC, HIPAA Audit Logging, Object Storage, BullMQ Queues) are strictly separated in `src/platform/` from clinical business domains (`src/modules/`).
3. **Hexagonal Architecture in Business Modules:** Every business module encapsulates driving adapters (`api/`), application use cases (`application/`), pure domain invariants (`domain/`), and driven adapters (`infrastructure/`).
4. **Data Ownership & Isolation:** Modules strictly own their database tables. Cross-module data access is governed via **Public Facades** and in-process **Domain Events**. Direct SQL/Prisma joins into sibling module tables are prohibited.
5. **Modern Accessible Frontend:** Built with React 19, Vite, Tailwind CSS 4, and Radix UI headless primitives, following container-presentation separation and TanStack Query server-state management.

---

## 2. Monorepo Organization

```text
elovira/
├── apps/
│   ├── api/             # NestJS Modular Monolith HTTP REST & WebSocket API
│   ├── web/             # React 19 + Vite Clinical Practitioner SPA
│   └── worker/          # BullMQ Background Job Worker Service
├── packages/
│   ├── shared/          # Pure domain building blocks (Result, BaseEntity, Id)
│   ├── database/        # MySQL 8.4 Prisma schema, migrations, and tenant extensions
│   ├── config/          # Zod-validated environment configuration loader
│   ├── logger/          # Structured Pino logger with automated HIPAA PHI redaction
│   ├── cache/           # Redis cache service with stampede protection
│   ├── queue/           # BullMQ queue connection factory and job descriptors
│   ├── events/          # In-process mediator and outbox event contracts
│   ├── permissions/     # Unified RBAC/ABAC role & permission policy engine
│   ├── api-client/      # Typed API client SDK consumed by apps/web
│   ├── ui/              # Elovira Clinical Design System (Radix + Tailwind v4 + DataGrid)
│   ├── design-system/   # Design tokens (colors, typography, spacing, themes)
│   ├── hooks/           # Headless React custom hooks
│   ├── frontend-utils/  # Clinical calculation helpers and browser formatters
│   └── testing/         # Shared test fixtures and test container harnesses
├── tooling/
│   ├── eslint/          # Flat ESLint configurations with strict import boundaries
│   ├── typescript/      # Centralized tsconfig presets (base, node24, react, library)
│   ├── prettier/        # Shared code formatting configuration
│   ├── generators/      # Plop scaffolding for new backend modules and frontend features
│   └── scripts/         # Monorepo boundary verification and operational scripts
├── infrastructure/
│   ├── compose/         # Docker Compose configurations (dev, test, prod)
│   ├── kubernetes/      # Production Kubernetes deployment manifests
│   ├── helm/            # Helm charts for automated cluster rollout
│   ├── terraform/       # Cloud infrastructure definitions (VPC, MySQL, Redis, S3)
│   └── monitoring/      # Prometheus scrape configs, Grafana clinical dashboards
├── docs/                # Enterprise architectural decision records (ADRs) & guides
└── scripts/             # Developer workstation bootstrapping scripts
```

---

## 3. Implementation Status

- [x] **Step 1:** Root Monorepo & Workspace Foundation Setup
- [ ] **Step 2:** Reference Audits & Architecture Documentation (`docs/reference-audit/` & `docs/decisions/`)
- [ ] **Step 3:** Git Governance, Commit Standards & CI/CD Pipelines
- [ ] **Step 4:** Shared Domain Core Package (`@elovira/shared`)
- [ ] **Step 5:** Database Persistence Package (`@elovira/database`)
- [ ] **Step 6:** Configuration & Observability Packages (`@elovira/config`, `@elovira/logger`)
- [ ] **Step 7:** Cache, Queue & Event Infrastructure (`@elovira/cache`, `@elovira/queue`, `@elovira/events`)
- [ ] **Step 8:** Security & Clinical Design System (`@elovira/permissions`, `@elovira/ui`)
- [ ] **Step 9:** NestJS Modular Monolith API (`apps/api`)
- [ ] **Step 10:** Dedicated BullMQ Background Worker (`apps/worker`)
- [ ] **Step 11:** React 19 + Vite Clinical SPA (`apps/web`)
- [ ] **Step 12:** Docker Compose & Infrastructure Stack (`infrastructure/`)
