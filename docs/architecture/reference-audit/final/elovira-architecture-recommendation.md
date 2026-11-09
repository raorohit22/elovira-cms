# Definitive Elovira Architecture Recommendation & Blueprint

**Document ID:** AUD-FIN-002  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Master Blueprint

Project Elovira is formally established as an **Enterprise Modular Monolith** housed within a unified **pnpm workspace monorepo**. 

```
                                  ELOVIRA MONOREPO ROOT
                                            │
        ┌───────────────────────────────────┼───────────────────────────────────┐
        ▼                                   ▼                                   ▼
    apps/web                            apps/api                            packages/
(React 19 + Vite)              (NestJS Modular Monolith)                    (Shared)
  - react-router-dom             - Platform Infrastructure Layer              - contracts/ (Zod)
  - Tailwind CSS v4              - Core Identity & Tenancy Layer              - shared-types/
  - @elovira/ui (Radix/ECharts)  - Domain Modules (Clinical, Billing, Pharmacy)- ui/ (Radix + Charts)
  - TanStack Query               - Integrations (ABDM, Gateways)              - config-eslint/
                                                                              - config-typescript/
```

---

## 2. Monorepo Directory Organization

```
elovira/
├── apps/
│   ├── web/                                  # Frontend Client
│   │   ├── src/
│   │   │   ├── app/                          # Routing (react-router-dom), Providers, Layouts
│   │   │   ├── features/                     # Feature-sliced modules (patients, billing, etc.)
│   │   │   │   └── patients/
│   │   │   │       ├── api/                  # TanStack Query hooks consuming @elovira/contracts
│   │   │   │       ├── components/           # Domain-specific patient components
│   │   │   │       ├── pages/                # Patient directory & registration pages
│   │   │   │       └── types/                # Feature-specific types
│   │   │   ├── components/                   # Shared UI components
│   │   │   │   ├── layout/                   # AppLayout, Header, Sidebar, ThemeCustomizer
│   │   │   │   └── charts/                   # ECharts components ported from reference
│   │   │   ├── styles/                       # index.css with Tailwind v4 @theme tokens
│   │   │   └── lib/                          # utils.ts (cn utility), api client
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   │
│   └── api/                                  # Backend Modular Monolith
│       ├── src/
│       │   ├── main.ts                       # Application bootstrap & defense pipeline
│       │   ├── app.module.ts                 # Root NestJS module wiring
│       │   │
│       │   ├── platform/                     # Universal Infrastructure Capabilities
│       │   │   ├── database/                 # Dual-pool PostgreSQL service, PgBouncer RLS
│       │   │   ├── redis/                    # Redis 7 client, pub/sub bus, locks
│       │   │   ├── queue/                    # BullMQ job queue infrastructure
│       │   │   ├── logging/                  # Structured JSON logger with PHI redaction
│       │   │   └── health/                   # Kubernetes liveness & readiness probes
│       │   │
│       │   ├── core/                         # Enterprise Business Governance
│       │   │   ├── identity/                 # IAM, JWT tokens, password hashing, sessions
│       │   │   ├── tenancy/                  # Multi-tenant isolation & organization bounds
│       │   │   ├── audit/                    # SHA-256 cryptographic audit hash chaining
│       │   │   ├── outbox/                   # Transactional outbox domain event dispatcher
│       │   │   └── numbering/                # Thread-safe atomic MRN/Invoice counters
│       │   │
│       │   ├── modules/                      # Healthcare Business Domains
│       │   │   ├── patient-management/       # Patient directory, registration, deduplication
│       │   │   ├── appointment-management/   # Scheduling, calendar feeds, doctor slots
│       │   │   ├── clinical-operations/      # Queue triage, encounters, vitals, SOAP notes
│       │   │   ├── electronic-health-records/# Longitudinal medical history, diagnoses, allergies
│       │   │   ├── pharmacy/                 # Medication formularies, dispensing, batch/FEFO
│       │   │   └── billing/                  # Invoicing, charge masters, payments, TPA claims
│       │   │
│       │   └── integrations/                 # External System Adapters
│       │       ├── abdm/                     # ABDM India (M1 ABHA, M2 HIP, M3 HIU)
│       │       ├── payment-gateways/         # Stripe & Razorpay webhook handlers
│       │       └── notifications/            # Push, WhatsApp, SMS, Email adapters
│       ├── package.json
│       ├── tsconfig.json
│       └── nest-cli.json
│
├── packages/
│   ├── contracts/                            # Shared Zod Schemas & API Request/Response DTOs
│   ├── shared-types/                         # Shared Canonical Domain Interfaces & Enums
│   ├── ui/                                   # Shared Radix Primitives & ECharts Visualization Library
│   ├── config-eslint/                        # Centralized ESLint configuration
│   └── config-typescript/                    # Base tsconfig with strict rules & path aliases
│
├── infrastructure/
│   ├── docker/
│   │   ├── compose.yaml                      # Local development (Postgres 17, Redis 7, PgBouncer)
│   │   ├── compose.test.yaml                 # CI/CD ephemeral testing environment
│   │   ├── api/Dockerfile                    # Multi-stage production Dockerfile for NestJS API
│   │   └── web/Dockerfile                    # Multi-stage Dockerfile (Nginx static build for Web)
│   └── scripts/                              # Automated DB migrations, backups, and restores
│
├── docs/                                     # Engineering Knowledge Base & ADRs
│   ├── architecture/reference-audit/         # Phase 0 Complete Audit (24 files)
│   └── implementation-plans/                 # Implementation Plans for every development phase
│
├── .github/workflows/                        # CI/CD Automation Pipeline
│   ├── pull-request.yml                      # PR checks: lint, typecheck, test, secret scan
│   └── ci.yml                                # Integration test & Docker build pipeline
│
├── package.json                              # Monorepo root manifest
├── pnpm-workspace.yaml                       # Monorepo workspace configuration
├── tsconfig.base.json                        # Monorepo root TypeScript configuration
└── .gitignore                                # Comprehensive secret & build ignore rules
```

---

## 3. Standardized Path Aliases Across the Workspace

To ensure predictable module imports without fragile relative paths (`../../..`):

* **Frontend (`apps/web`):**
  * `@/*` $\rightarrow$ `apps/web/src/*`
  * `@elovira/contracts` $\rightarrow$ `packages/contracts/src`
  * `@elovira/shared-types` $\rightarrow$ `packages/shared-types/src`
  * `@elovira/ui` $\rightarrow$ `packages/ui/src`
* **Backend (`apps/api`):**
  * `@platform/*` $\rightarrow$ `apps/api/src/platform/*`
  * `@core/*` $\rightarrow$ `apps/api/src/core/*`
  * `@modules/*` $\rightarrow$ `apps/api/src/modules/*`
  * `@integrations/*` $\rightarrow$ `apps/api/src/integrations/*`
  * `@elovira/contracts` $\rightarrow$ `packages/contracts/src`
  * `@elovira/shared-types` $\rightarrow$ `packages/shared-types/src`

These aliases will be registered consistently across `tsconfig.json`, `vite.config.ts`, `nest-cli.json`, and ESLint configuration.
