<div align="center">

# 🏥 Elovira Enterprise Clinic & Hospital Management System (CMS / HIS)

### *The Unified, High-Throughput Healthcare Monolith for Modern Clinical Networks*

[![Release](https://img.shields.io/badge/release-v1.0.0--enterprise-0ea5e9.svg?style=for-the-badge&logo=git)](CHANGELOG.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5_Strict-3178c6.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.3_Modular_Monolith-ea2845.svg?style=for-the-badge&logo=nestjs)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-18.3_Vite_8-61dafb.svg?style=for-the-badge&logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17_Native_RLS-4169e1.svg?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7_Alpine-dc382d.svg?style=for-the-badge&logo=redis)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose_Orchestrated-2496ed.svg?style=for-the-badge&logo=docker)](docker-compose.yml)
[![Tests](https://img.shields.io/badge/Vitest-54%2F54_Passing-10b981.svg?style=for-the-badge&logo=vitest)](apps/web)
[![Throughput](https://img.shields.io/badge/Benchmark-293.94_req%2Fs-8b5cf6.svg?style=for-the-badge&logo=speedtest)](docs/benchmarks/LOAD_TEST_REPORT.md)
[![HIPAA Ready](https://img.shields.io/badge/Compliance-HIPAA_%26_GDPR_Ready-059669.svg?style=for-the-badge&logo=shield)](docs/security)

</div>

---

## 📌 Executive Summary

**Elovira Enterprise CMS / HIS** is an all-in-one healthcare enterprise operating platform engineered for multi-specialty hospitals, outpatient clinical networks, diagnostic centers, and telemedicine practices. 

Architected as a resilient **modular monolith**, Elovira unifies **Electronic Medical Records (EMR)**, **Hospital Information Systems (HIS)**, **Human Resource Management (HRM)**, **Diagnostic Pathology & Imaging**, **Formulary Pharmacy Inventory**, **Double-Entry General Ledger**, and **HIPAA-Compliant Patient Portals** into a single cohesive runtime.

### Key Architectural Tenets
- **Zero Client-Side Mock Data**: 100% of routes, dashboards, and operational widgets are wired to relational database endpoints with TanStack Query caching and mutation invalidation.
- **Native Row-Level Security (RLS)**: Bank-grade tenant isolation enforced at the PostgreSQL engine level via session variables (`current_setting('app.current_tenant_id')`).
- **Durable Event-Driven Queueing**: Asynchronous job ingestion engine backed by PostgreSQL and Redis for notifications, reminders, lab alerts, and payment webhooks.
- **Strict Staff-Engineer Standards**: Strict TypeScript (`0 any`), single responsibility modules, decoupled container/presentation views (< 300 LOC per file), and comprehensive error handling.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Clients["Presentation Layer (SPA & Mobile Web)"]
        WebAdmin["Admin & Clinical Portal\n(Vite 8 + React 18 + TanStack Router)"]
        WebDoctor["Doctor Workstation\n(SOAP, E-Rx, Schedules, Reviews)"]
        WebPatient["Patient Portal & Telemedicine\n(WebRTC Audio/Video, Invoices)"]
    end

    subgraph Gateway["Edge & Gateway (Docker / Nginx)"]
        Nginx["Reverse Proxy & Static Cache\n(Port 8080)"]
        RateLimiter["Rate Limiting & DoS Shield\n(@nestjs/throttler)"]
    end

    subgraph Monolith["Elovira Core API Monolith (NestJS 10 - Port 3000)"]
        IAM["IAM & Security Domain\n(JWT, RBAC, Multi-Tenant Context)"]
        Clinic["Clinical EMR & HIS Domain\n(Appointments, SOAP, Encounters)"]
        DoctorPortal["Doctor Workstation Domain\n(Schedule Planner, Triage, Leaves)"]
        PatientPortal["Patient Portal & Telemedicine\n(WebRTC Rooms, Health Reports)"]
        Diagnostics["Diagnostics & Laboratory\n(Test Catalog, Orders, Results)"]
        Pharmacy["Pharmacy & Inventory\n(Stock Alerts, Batch Expiry, Rx)"]
        Finance["Financial Accounting\n(General Ledger, Chart of Accounts, Invoices)"]
        HRM["Human Resource Suite\n(Employees, Attendance, Leaves, Payroll)"]
        Jobs["Durable Job Queue Engine\n(Reminders, Webhooks, SMS/Email)"]
    end

    subgraph DataStore["Enterprise Persistence & Infrastructure"]
        Postgres[("PostgreSQL 17 Alpine\n(Port 5433 / Native RLS / Migrations 001-087)")]
        RedisStore[("Redis 7 Alpine\n(Port 6379 / Distributed Cache & PubSub)")]
        Mailpit[("Mailpit SMTP Sandbox\n(Port 1025 SMTP / 8025 Web UI)")]
    end

    Clients --> Gateway
    Gateway --> Monolith
    Monolith --> Postgres
    Monolith --> RedisStore
    Monolith --> Mailpit
```

---

## 📦 Core Enterprise Modules & Capabilities

| Module | Description | Key Capabilities |
| :--- | :--- | :--- |
| **🩺 Clinical EMR & HIS** | Core Electronic Health Records | Patient demographics, clinical encounters, diagnostic SOAP notes, vitals telemetry, ICD-10 codification, collision-free appointment scheduling. |
| **👨‍⚕️ Doctor Workstation** | Clinician Operations Suite | Real-time triage queues, weekly availability planner, electronic prescription dispatch, leave requests, and verified patient reviews. |
| **📱 Patient Portal & Telemedicine** | Self-Service Patient Engagement | Appointment self-booking, personal health reports, itemized billing payment settlement, dynamic medical forms, and WebRTC video consultations. |
| **🧪 Diagnostics & Pathology** | Laboratory Information System (LIS) | Diagnostic test catalog, specimen tracking, multi-parameter lab orders, and pathologist verification workflows. |
| **💊 Pharmacy & Formulary** | Pharmaceutical Inventory | National formulary tracking, stock level telemetry, batch expiration monitoring, low-stock reorder thresholds, and prescription fulfillment. |
| **📊 Financial Accounting** | Double-Entry General Ledger | Standard Chart of Accounts, debit/credit journal entries, patient invoicing, card payment collection, tax compliance, and automated P&L reports. |
| **👥 Human Resource Management** | Enterprise HRM Suite | Employee directory, department hierarchies, biometric attendance tracking, multi-tier leave approval, holiday calendars, and automated payroll runs. |
| **📄 Patient Documents & Consents** | Regulatory Documents Archive | HIPAA-compliant health documents, cryptographic consent signatures (Informed Consent, Research Opt-out), and JSON-schema medical forms. |
| **🛡️ IAM, RBAC & Multi-Tenancy** | Enterprise Security Core | Tenant-isolated databases via PostgreSQL RLS, granular permission decorators (`@RequirePermissions`), session invalidation, and GDPR Article 17 erasure. |

---

## ⚡ Concurrency & Benchmark Performance

Elovira includes an automated load testing orchestrator driving **100 concurrent connections** across multi-tenant database endpoints (`autocannon v8.0.0`).

> Full details available in [docs/benchmarks/LOAD_TEST_REPORT.md](docs/benchmarks/LOAD_TEST_REPORT.md).

| Benchmark Scenario | Target Endpoint | Concurrency | Mean Throughput | Median Latency (p50) | Latency p95 | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Baseline Readiness** | `GET /health/readiness` | 100 | **280.94 req/s** | 206 ms | 1611 ms | ✅ PASSED |
| **2. Multi-Tenant DB RLS** | `GET /tenants` | 100 | **161.20 req/s** | 158 ms | 573 ms | ✅ PASSED |
| **3. Durable Job Ingestion** | `POST /jobs/enqueue` | 100 | **254.00 req/s** | 184 ms | 827 ms | ✅ PASSED |
| **4. DoS Burst Protection** | `GET /health/liveness` | 200 (Burst) | **171.09 req/s** | — | — | ✅ 429 SHIELD |
| **5. Mixed Enterprise Load** | `Health + RLS + Jobs + Metrics` | 100 | **293.94 req/s** | 205 ms | 505 ms | ✅ PASSED |

- **Peak Tested Throughput**: **293.94 requests/second** on multi-tenant mixed traffic.
- **Resource Footprint**: API container consumes under 250 MiB of RAM under full 100-connection concurrent load.

---

## 🛠️ Technology Stack

```
Runtime: Node.js 22 LTS (Alpine)
Package Engine: pnpm v11+ (Multi-Package Workspaces)
```

### Backend (`apps/api`)
- **Framework**: NestJS 10.3 (TypeScript 5.5 Strict)
- **Database Engine**: PostgreSQL 17 Alpine + `pg` Pool + Native Row-Level Security (RLS)
- **Distributed Cache & Broker**: Redis 7 Alpine (`ioredis`)
- **Security & Hardening**: `@nestjs/throttler` (Rate Limiting), `helmet` (HTTP Headers), `bcryptjs` (Password Hashing)
- **API Documentation**: OpenAPI / Swagger v7 at `/api/docs`
- **Testing**: Jest 29 + Supertest for E2E integration verification

### Frontend (`apps/web`)
- **Framework**: React 18.3 + TypeScript 5.5 Strict
- **Build Tool**: Vite 8 (Hot Module Replacement, Tree Shaking)
- **Routing**: TanStack Router (Type-Safe Client Routing)
- **Server Cache & State**: TanStack Query v5 (React Query)
- **UI Architecture**: Tailwind CSS 3.4 + Radix UI Primitives + Shadcn UI
- **Data Tables & Charts**: TanStack Table v8, ApexCharts, Lucide Icons, KaTeX Math
- **Testing**: Vitest 5.1 + Happy-DOM (54/54 automated unit tests)

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: `v20.0.0` or higher (`v22.x` recommended)
- **pnpm**: `v9.0.0` or higher (`corepack enable && corepack use pnpm@latest`)
- **Docker & Docker Compose**: Docker Desktop or Docker Engine 24+

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/raorohit22/elovira-cms.git
cd elovira-cms
pnpm install
```

### 2. Launch Containerized Infrastructure Stack

Start PostgreSQL 17, Redis 7, Mailpit SMTP, API, and Web containers:

```bash
docker compose up -d
```

Verify container health:
```bash
docker compose ps
```

### 3. Run Database Migrations & Enterprise Seeding

Apply all 87 transactional SQL migrations and populate relational demo datasets:

```bash
# Execute schema migrations (001 through 087)
pnpm db:migrate

# Seed comprehensive clinical, financial, HRM, and doctor datasets
pnpm db:seed
```

### 4. Start Local Development Servers (Optional)

If developing outside Docker containers:

```bash
# Runs both NestJS backend (:3000) and Vite frontend (:5173) concurrently
pnpm dev
```

---

## 🌐 Service Endpoints & Port Allocation

| Service | Protocol | Host Port | Target Container Port | URL |
| :--- | :---: | :---: | :---: | :--- |
| **Web Application (SPA)** | HTTP | `8080` *(Docker)* / `5173` *(Dev)* | `80` *(nginx)* | [http://localhost:8080](http://localhost:8080) |
| **Core REST API** | HTTP | `3000` | `3000` | [http://localhost:3000](http://localhost:3000) |
| **Swagger / OpenAPI Specs** | HTTP | `3000` | `3000` | [http://localhost:3000/api/docs](http://localhost:3000/api/docs) |
| **PostgreSQL 17** | TCP | `5433` | `5432` | `postgresql://postgres:postgres@localhost:5433/elovira_dev` |
| **Redis 7 Cache** | TCP | `6379` | `6379` | `redis://localhost:6379` |
| **Mailpit Web UI (Emails)** | HTTP | `8025` | `8025` | [http://localhost:8025](http://localhost:8025) |
| **Mailpit SMTP Server** | SMTP | `1025` | `1025` | `localhost:1025` |

---

## 🔐 Default Enterprise Demo Credentials

All pre-seeded clinical and administrative accounts share the secure default development password:

```text
Default Password: Admin123!
```

| Account Role | Email Address | Assigned Permissions & Scope |
| :--- | :--- | :--- |
| **Super Administrator** | `admin@elovira.dev` | Global tenant access, IAM management, billing, role configuration. |
| **Lead Cardiologist** | `dr.smith@elovira.dev` | Clinical workstation, SOAP notes, appointments, schedules, reviews. |
| **Consultant Internist** | `dr.chen@elovira.dev` | Inpatient/outpatient EMR, prescription authoring, lab orders. |
| **Chief Receptionist** | `receptionist@elovira.dev` | Front-desk queue management, patient check-in, token dispatch. |
| **Head Clinical Nurse** | `nurse.sarah@elovira.dev` | Patient triage, vital telemetry recording, encounter updates. |
| **Lead Pharmacist** | `pharmacist@elovira.dev` | Formulary catalog, stock replenishment, prescription dispensing. |

---

## 🧪 Testing & Quality Gates

Elovira enforces strict automated testing before any code reaches production:

```bash
# 1. Monorepo TypeScript compilation check (0 errors required)
pnpm typecheck

# 2. Frontend unit and component tests (Vitest)
pnpm test

# 3. Backend End-to-End integration tests (Jest)
pnpm test:e2e

# 4. Full concurrent load testing benchmark (100 connections)
pnpm --filter @elovira/api test:load:full

# 5. Security & secret scanning
pnpm secret:scan
```

---

## 📂 Monorepo Repository Structure

```text
elovira/
├── apps/
│   ├── api/                           # NestJS 10 Modular Monolith Backend
│   │   ├── src/
│   │   │   ├── apps/
│   │   │   │   ├── clinic/            # Clinical EMR, Encounters, Invoices, Appointments
│   │   │   │   └── his/               # Hospital Information System & Patient Portals
│   │   │   ├── common/                # Decorators, Filters, Guards, RequestContext
│   │   │   ├── infrastructure/
│   │   │   │   └── database/          # Migrations (001–087), Seeders, DatabaseService
│   │   │   └── modules/               # IAM, Jobs, Numbering, Health, System Monitoring
│   │   ├── test/load/                 # Autocannon High-Concurrency Benchmark Suite
│   │   └── Dockerfile
│   └── web/                           # React 18 + Vite 8 Single-Page Application
│       ├── src/
│       │   ├── components/            # Shadcn UI primitives, Reusable widgets, Layouts
│       │   ├── features/              # Feature-sliced modules (Doctor, Receptionist, etc.)
│       │   ├── lib/hooks/             # TanStack Query custom hooks (0 mock data)
│       │   └── routes/                # TanStack Router type-safe file routes
│       └── Dockerfile
├── docs/
│   ├── architecture/                  # Architectural Decision Records (ADRs)
│   ├── benchmarks/                    # Markdown Benchmark Reports & Latency Plots
│   └── security/                      # Threat Models & Regulatory Compliance Matrices
├── infrastructure/                    # PostgreSQL init scripts, Redis, Mailpit configs
├── scripts/                           # Database backup, CI migration, and seed scripts
├── docker-compose.yml                 # Multi-container enterprise orchestration
├── CHANGELOG.md                       # Comprehensive version history & track logs
└── package.json                       # pnpm root workspace configuration
```

---

## 🔒 Security & Regulatory Compliance

- **HIPAA Safeguards**: 
  - Encryption at rest and in transit (TLS 1.3).
  - Explicit multi-tenant Row-Level Security ensuring zero cross-tenant patient record leakage.
  - Granular audit logging recording practitioner ID, patient ID, timestamp, and IP address for every EHR access.
- **GDPR Article 17 (Right to Erasure)**:
  - Cryptographic pseudonymization and hard-deletion endpoints for GDPR compliance requests.
- **DDoS & Socket Exhaustion Protection**:
  - Sliding-window rate limiters with automatic HTTP 429 response backpressure to protect downstream services.
- **Secret Scanning**:
  - Pre-commit Gitleaks inspection ensuring zero private keys or production secrets enter revision control.

---

## 📜 License & Enterprise Support

This software is licensed under the **Proprietary Enterprise License**. All rights reserved.

For commercial licensing, hospital deployment consulting, or technical support:
- **Repository**: [https://github.com/raorohit22/elovira-cms](https://github.com/raorohit22/elovira-cms)
- **Organization**: Elovira Health Technologies
- **Lead Maintainer**: `@raorohit22`
