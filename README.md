# ELOVIRA — Enterprise Clinic Management System (CMS)

[![Architecture: Modular Monolith](https://img.shields.io/badge/Architecture-Modular%20Monolith-blue.svg)](docs/architecture/reference-audit/final/elovira-architecture-recommendation.md)
[![TypeScript: Strict](https://img.shields.io/badge/TypeScript-Strict%20Mode-blue.svg)](tsconfig.base.json)
[![Security: Zero Trust](https://img.shields.io/badge/Security-Zero%20Trust%20Default--Deny-green.svg)](docs/architecture/reference-audit/decisions/security-recommendations.md)
[![Database: PostgreSQL 17 RLS](https://img.shields.io/badge/PostgreSQL-17%20with%20Native%20RLS-336791.svg)](docs/architecture/reference-audit/backend/tenant-isolation-audit.md)

---

## 🏥 About Project Elovira

**Elovira** is an enterprise-grade **Clinic Management System (CMS)** designed for outpatient clinic networks, specialty practices, polyclinics, and diagnostic centers.

Built as an **Enterprise Modular Monolith**:

- **Frontend (`apps/web`):** React 19, Vite, `react-router-dom`, Tailwind CSS v4 design tokens, Radix UI accessible primitives, and an enterprise Apache ECharts data visualization library.
- **Backend (`apps/api`):** NestJS, PostgreSQL 17 with Native Row-Level Security (RLS), Redis 7 caching, PgBouncer pooling, and thread-local tenant isolation via `AsyncLocalStorage`.
- **Shared Packages (`packages/*`):** End-to-end type safety and validation sharing using Zod (`@elovira/contracts`), canonical domain entities (`@elovira/shared-types`), and design primitives (`@elovira/ui`).

---

## 🩺 Core CMS Business Modules (28 Modules)

1. **Dashboard & Operational Telemetry** (Outpatient statistics, daily patient volume, revenue)
2. **Patient Registration & MPI** (Demographics, national ID, contact details, emergency contacts)
3. **Patient Directory** (Master patient search, filter, patient 360 overview)
4. **Appointment Management** (Calendar, slot booking, doctor availability, recurring visits)
5. **OPD Queue Management** (Live queue triage, token generation, waiting room board)
6. **Practitioners & Clinicians** (Doctor profiles, specialties, schedules, consult tariffs)
7. **Clinical Encounters** (OPD visits, chief complaints, physical exam notes)
8. **Electronic Health Records (EHR)** (Longitudinal clinical timeline, SOAP notes)
9. **Patient Vitals Tracking** (Blood pressure, heart rate, temperature, SpO2, BMI)
10. **Medical History & Allergies** (Past surgical history, chronic illnesses, drug allergies)
11. **ICD-10 Diagnoses** (Primary, secondary, and differential diagnoses)
12. **Prescription Writer** (Medication dosage, frequency, duration, instructions)
13. **Outpatient Laboratory** (Lab test catalogue, order creation, specimen accessioning, results)
14. **Dispensary & Clinic Pharmacy** (Clinic formulary, batch & expiry FEFO tracking, dispensing)
15. **Minor Procedures** (Outpatient clinical procedures, clinical notes)
16. **Billing & Invoicing** (Itemized invoice generation, submittable ledger, receipt generation)
17. **Tariffs & Pricing Master** (Consultation rates, procedure tariffs, package discounts)
18. **Teleconsultation** (Remote video visit scheduling, participant tokens)
19. **Patient Portal** (Self-service appointment booking, prescription access, invoice download)
20. **Notifications** (SMS and Email appointment reminders, ready-for-pickup alerts)
21. **Document Management** (Medical certificates, lab PDF uploads, referral letters)
22. **Clinical Forms Builder** (Custom intake questionnaires, specialty assessment forms)
23. **Follow-Up Management** (Automated follow-up scheduling, chronic disease recall)
24. **Staff & Clinic Roles** (Nurses, receptionists, billing clerks, medical assistants)
25. **Multi-Location Branches** (Branch management for clinic chains, room allocations)
26. **Clinical & Operational Reports** (Daily collections, doctor performance, patient footfall)
27. **Patient Consent Management** (Treatment consent, teleconsult consent, digital signatures)
28. **Clinical Terminology** (SNOMED CT & ICD-10 medical lookup catalogue)

---

## 🏛️ Monorepo Structure

```
elovira/
├── apps/
│   ├── web/                     # React 19 Client Application (react-router-dom)
│   └── api/                     # NestJS Modular Monolith API (CMS Core)
├── packages/
│   ├── contracts/               # Shared Zod Schemas & API Request/Response DTOs
│   ├── shared-types/            # Canonical Healthcare Domain Interfaces & Enums
│   ├── ui/                      # Radix UI Primitives & ECharts Visualization Library
│   ├── config-eslint/           # Shared ESLint Standards
│   └── config-typescript/       # Shared TypeScript Configurations
├── infrastructure/              # Docker Compose (PostgreSQL 17, Redis 7, PgBouncer)
├── docs/                        # Engineering Knowledge Base & Reference Audits
│   ├── architecture/            # Architectural blueprints & Phase 0 Deep Audit
│   └── implementation-plans/    # Detailed engineering plans per phase
└── .github/                     # Production CI/CD workflows
```

---

## 🚀 Quickstart & Development

### Prerequisites

- **Node.js:** `>= 20.0.0`
- **pnpm:** `>= 9.0.0`
- **Docker & Docker Compose:** For running local PostgreSQL and Redis

### 1. Environment Configuration

```bash
cp .env.example .env
```

### 2. Launch Infrastructure Services

```bash
pnpm run docker:up
```

### 3. Install Dependencies & Build

```bash
pnpm install
pnpm run build
```

### 4. Start Development Mode

```bash
pnpm run dev
```

---

## 📚 Engineering Documentation

- **[Phase 0 Reference Audit Master Index](docs/architecture/reference-audit/README.md)**
- **[Definitive Elovira Architecture Blueprint](docs/architecture/reference-audit/final/elovira-architecture-recommendation.md)**
- **[Master Technology Selection Matrix](docs/architecture/reference-audit/decisions/technology-selection.md)**
- **[Healthcare Security & DPDP Compliance Standards](docs/architecture/reference-audit/decisions/security-recommendations.md)**
- **[Architecture Decision Records (ADRs)](docs/architecture/reference-audit/decisions/open-architectural-decisions.md)**
