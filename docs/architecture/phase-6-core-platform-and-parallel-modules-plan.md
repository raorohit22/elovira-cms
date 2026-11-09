# Phase 6 & Module-by-Module Parallel Execution Plan

## Enterprise Modular Monolith Backend (`apps/api`) & Modern SPA Frontend (`apps/web`)

**Project:** Elovira Clinic Management System (CMS)  
**Author:** Staff Software Engineer / Lead Systems Architect  
**Status:** Architecture Specification & Engineering Roadmap  
**Date:** 2026-11-09

---

## 1. Architectural Philosophy & Strategy

Elovira adheres to an **Enterprise Modular Monolith** on the backend paired with a **Modern Single-Page Application (SPA)** on the frontend. Both applications share canonical types from `@elovira/shared-types`, Zod validation schemas and DTOs from `@elovira/contracts`, and design-system primitives from `@elovira/ui`.

To ensure rapid business value and end-to-end verifiability, development will proceed in **Vertical Slices (Parallel Waves)**: for each CMS business module, the backend API endpoints and frontend pages/components are delivered in lockstep.

```mermaid
flowchart TD
    subgraph Shared["Monorepo Shared Foundations"]
        Types["@elovira/shared-types\n(Domain Enums & Models)"]
        Contracts["@elovira/contracts\n(Zod Schemas & DTOs)"]
        UI["@elovira/ui\n(Radix UI + Data Tables + ECharts)"]
    end

    subgraph Backend["Backend Modular Monolith (apps/api)"]
        Kernel["Platform Kernel\n(Dual DB Pool, Redis, BullMQ, Outbox, Logger)"]
        Defense["6-Stage Defense Pipeline\n(Context, Auth, Throttler, Deny-All, RBAC, Filters)"]
        ModulesAPI["CMS Modules (apps/api/src/modules/*)\n(Auth, Patients, OPD, Encounters, Pharmacy, Billing)"]
        Kernel --> Defense --> ModulesAPI
    end

    subgraph Frontend["Frontend SPA (apps/web)"]
        Shell["Application Shell\n(react-router-dom, Layouts, Theme)"]
        ApiClient["API Client & TanStack Query Cache\n(Axios Interceptors, Tenant Scoping)"]
        FeaturesWeb["CMS Features (apps/web/src/features/*)\n(Forms, Data Tables, Charts, Modals)"]
        Shell --> ApiClient --> FeaturesWeb
    end

    Shared --> Backend
    Shared --> Frontend
    ModulesAPI <-->|"REST API / JSON Envelopes"| ApiClient
```

---

## 2. Core Platform Architecture: Backend (`apps/api`)

### 2.1 Technology Stack

- **Framework:** NestJS 10 (Fastify or Express HTTP adapter, strict TypeScript).
- **Database Engine:** PostgreSQL 17 with dual-pool routing (`PrimaryWriterPool` + `ReadReplicaPool`).
- **Isolation:** Native PostgreSQL Row-Level Security (`app.current_tenant_id`) injected per transaction.
- **Caching & Async Queues:** Redis 7 + BullMQ for asynchronous jobs (outbox processor, notifications).
- **Audit & Integrity:** SHA-256 hash chaining on all data mutations.
- **Ledger Semantics:** Frappe-style `doc_status` (0: Draft, 1: Submitted, 2: Cancelled) for financial & clinical records.

### 2.2 Layered Directory Structure per Business Module

Every CMS module inside `apps/api/src/modules/<module-name>/` follows clean separation of concerns:

```
apps/api/src/modules/<module-name>/
├── controllers/          # HTTP controllers (request validation, status codes, OpenAPI docs)
├── services/             # Application use-cases and transactional orchestration
├── domain/               # Domain entities, invariants, and business rules
├── repositories/         # Database persistence with RLS tenant context
├── dto/                  # Request / Response DTOs mapped to @elovira/contracts
└── <module-name>.module.ts # NestJS module definition with explicit exports
```

### 2.3 The 6-Stage Defense-in-Depth Pipeline

Every incoming HTTP request traverses 6 strictly ordered defense layers:

1. **`RequestContextMiddleware`:** Initializes `AsyncLocalStorage` context with `correlationId`, `tenantId`, `clientIp`, and `startTime`.
2. **`TokenAuthMiddleware`:** Parses Bearer JWT, verifies signature with public key, and hydrates `request.user`.
3. **`ThrottlerGuard`:** Redis-backed rate limiting per tenant and IP address.
4. **`DefaultDenyAuthGuard`:** Rejects all unauthenticated requests by default; only routes explicitly decorated with `@Public()` are allowed without a token.
5. **`RbacGuard`:** Evaluates fine-grained permissions against the user's active tenant roles (`@RequirePermissions('patient:read', 'patient:write')`).
6. **`GlobalExceptionFilter` & `TransformResponseInterceptor`:** Standardizes all API responses into enterprise JSON envelopes:
   ```json
   {
     "success": true,
     "data": { ... },
     "meta": { "correlationId": "uuid", "timestamp": "ISO-8601" }
   }
   ```

---

## 3. Core Platform Architecture: Frontend (`apps/web`)

### 3.1 Technology Stack

- **Build Tool & Runtime:** Vite 6, React 19, TypeScript strict mode.
- **Routing Engine:** `react-router-dom` (v6/v7) with nested layout architecture:
  - `AuthLayout`: Centered, distraction-free shell for Login, Reset Password, 2FA.
  - `DashboardLayout`: Full clinic workspace with responsive `AppSidebar`, `AppHeader`, tenant switcher, branch selector, and breadcrumbs.
  - Route guards: `<RequireAuth>`, `<RequirePermission>`, and `<RequireTenant>`.
- **Styling & Theme:** Tailwind CSS v4 with design tokens from `@elovira/ui/styles/theme.css`.
- **State Management:**
  - **Server Cache:** `@tanstack/react-query` (TanStack Query) for declarative data fetching, caching, and optimistic updates.
  - **Client Session:** Zustand store for user session, active tenant, active clinic branch, and UI preferences.
- **Forms & Validation:** `react-hook-form` with `@hookform/resolvers/zod` utilizing `@elovira/contracts` schemas.
- **Data Visualization & Grids:** Pre-built `@elovira/ui` Apache ECharts suite and virtualized Data Table components.

---

## 4. Module-by-Module Parallel Execution Waves

We divide the implementation into **9 sequential waves**. Each wave delivers a complete vertical slice: Backend APIs + Frontend Pages + Contracts + Unit/E2E Tests.

```mermaid
flowchart LR
    W1["Wave 1\nCore Auth & Tenancy"] --> W2["Wave 2\nBranches & Roles"]
    W2 --> W3["Wave 3\nPatient Intake & 360"]
    W3 --> W4["Wave 4\nAppointments & Live OPD Queue"]
    W4 --> W5["Wave 5\nEncounters, Vitals & Diagnoses"]
    W5 --> W6["Wave 6\nPrescriptions & Pharmacy"]
    W6 --> W7["Wave 7\nLaboratory & Diagnostics"]
    W7 --> W8["Wave 8\nBilling, Tariffs & Cashier POS"]
    W8 --> W9["Wave 9\nExecutive Analytics & Audit"]
```

---

### Wave 1: Core Platform Shell, Authentication & Multi-Tenancy

#### Backend (`apps/api`)

- **Modules:** `platform/`, `modules/identity/`
- **Endpoints:**
  - `POST /api/v1/auth/login`: Authenticates user, issues access token (short-lived) + refresh token (HTTP-only cookie).
  - `POST /api/v1/auth/refresh`: Issues fresh access token.
  - `POST /api/v1/auth/logout`: Revokes refresh token in Redis.
  - `GET /api/v1/auth/me`: Returns user profile, active tenant memberships, permissions.
  - `POST /api/v1/auth/switch-tenant`: Switches active clinic tenant session.
- **Infrastructure:**
  - `DatabaseService` (Postgres 17 primary writer + read replica pool).
  - `RedisService` (connection pool & cache).
  - `LoggerService` (Winston JSON logging).
  - Defense pipeline middleware & guards.

#### Frontend (`apps/web`)

- **Shell & Layouts:**
  - Setup Vite + React 19 + `react-router-dom`.
  - `AuthLayout` (centered split card with healthcare branding).
  - `DashboardLayout` (collapsible navigation sidebar, header, user avatar menu, notifications drawer).
- **Pages & Components:**
  - `/login`: Email & password form with validation, remember me, error alerts.
  - `/forgot-password`: Password recovery request.
  - Session Store (`useAuthStore`) and Axios interceptor for automatic JWT renewal.
  - Global TanStack Query Provider with retry and cache policies.

---

### Wave 2: Clinic Administration, Branches & Staff Management

#### Backend (`apps/api`)

- **Modules:** `modules/tenants/`, `modules/branches/`, `modules/users/`, `modules/roles/`
- **Endpoints:**
  - `GET /api/v1/tenants/current`: Clinic tenant metadata and operational settings.
  - `GET /api/v1/branches`: List clinic branches (`cln_branches`).
  - `POST /api/v1/branches`: Create new clinic branch.
  - `GET /api/v1/users`: List clinic staff with role filters.
  - `POST /api/v1/users`: Invite staff member and assign roles.
  - `GET /api/v1/roles`: List available RBAC roles and permissions.

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/admin/branches`: Data table of clinic locations, address, contact, operating hours modal.
  - `/admin/staff`: Staff directory using `@elovira/ui` Data Table with search, role badges, and status toggle.
  - `/admin/staff/new`: Staff onboarding modal with role selection and branch assignment.
  - Header branch selector: Allows staff to switch between clinic branches.

---

### Wave 3: Patient Intake, Registration & Patient 360 View

#### Backend (`apps/api`)

- **Modules:** `modules/patients/`
- **Endpoints:**
  - `GET /api/v1/patients`: Paginated patient search (name, MRN, phone, national ID).
  - `POST /api/v1/patients`: Patient registration with auto-generated MRN (`cln_patients` + `numbering_series`).
  - `GET /api/v1/patients/:id`: Comprehensive Patient 360 profile (demographics, emergency contacts, allergy history).
  - `PUT /api/v1/patients/:id`: Update patient details.

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/patients`: Enterprise Patient Directory using `@elovira/ui` Data Table with virtual scrolling, phone search, MRN filter, and export.
  - `/patients/register`: Patient registration dialog / drawer with tabs:
    - _Demographics:_ Name, DOB, gender, blood group, marital status.
    - _Contact & Identification:_ Phone, email, address, Aadhaar/National ID.
    - _Emergency Contacts:_ Kin name, relation, emergency phone.
  - `/patients/:id`: Patient 360 workspace showing medical summary, active allergies badge list, and clinical history tabs.

---

### Wave 4: Doctor Schedules, Appointments & Live OPD Queue

#### Backend (`apps/api`)

- **Modules:** `modules/appointments/`, `modules/queue/`
- **Endpoints:**
  - `GET /api/v1/practitioners`: List clinicians and specialties.
  - `GET /api/v1/appointments/slots`: Available time slots by doctor and date.
  - `POST /api/v1/appointments`: Book appointment (`cln_appointments` with atomic sequence `APT-XXXX`).
  - `GET /api/v1/queue/today`: Real-time OPD queue status for current clinic branch (`cln_queue_entries`).
  - `PATCH /api/v1/queue/:id/status`: Transition token status (`waiting` $\rightarrow$ `called` $\rightarrow$ `in_consultation` $\rightarrow$ `completed` $\rightarrow$ `no_show`).

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/appointments`: Interactive appointment calendar and slot scheduling view.
  - `/appointments/book`: Modal to select patient, practitioner, slot, and visit reason.
  - `/opd/queue`: Real-time OPD Token Display Board:
    - Calling status cards ("Now Calling Token #12 - Dr. Sharma - Room 4").
    - Queue action buttons for nurses and receptionists (Call, Start, Complete, Skip).
    - Auto-refreshing queue state using TanStack Query interval polling.

---

### Wave 5: Clinical Encounters, Vitals, Diagnoses & Medical History

#### Backend (`apps/api`)

- **Modules:** `modules/encounters/`, `modules/clinical/`
- **Endpoints:**
  - `POST /api/v1/encounters`: Start clinical consultation session (`cln_encounters`).
  - `POST /api/v1/encounters/:id/vitals`: Record clinical vitals (BP, pulse, temp, SpO2, BMI).
  - `POST /api/v1/encounters/:id/diagnoses`: Attach ICD-10 diagnoses (primary, secondary, provisional).
  - `POST /api/v1/encounters/:id/allergies`: Record drug/food allergies.
  - `POST /api/v1/encounters/:id/finalize`: Finalize and sign encounter note (locks note against changes).

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/clinical/consultation/:encounterId`: Doctor Consultation Desk:
    - Left column: Patient info, allergies warning banner, historical vitals sparkline.
    - Center column: Chief complaints, SOAP clinical notes (Subjective, Objective, Assessment, Plan).
    - Right column: Vitals entry card with normal/abnormal color coding.
    - ICD-10 Search Combobox: Autocomplete search for diagnoses.
  - Historical Vitals Visualizer: Embedded `@elovira/ui` Line Chart plotting BP and pulse trends over previous visits.

---

### Wave 6: Electronic Prescriptions (e-Rx) & Clinic Pharmacy

#### Backend (`apps/api`)

- **Modules:** `modules/prescriptions/`, `modules/pharmacy/`
- **Endpoints:**
  - `POST /api/v1/prescriptions`: Issue electronic prescription with itemized medications, dosage, route, frequency, and instructions.
  - `GET /api/v1/pharmacy/inventory`: List clinic dispensary medication stock, batch numbers, and expiry dates.
  - `POST /api/v1/pharmacy/dispense`: Dispense prescribed medications and atomically deduct batch inventory.

#### Frontend (`apps/web`)

- **Pages & Components:**
  - Doctor e-Rx Pad inside Consultation Desk:
    - Medication searchable dropdown (formulary drugs).
    - Dosage calculator (frequency, duration in days, food instructions).
  - `/pharmacy/queue`: Dispensary queue showing pending prescriptions.
  - `/pharmacy/dispense/:prescriptionId`: Dispensing checklist with batch verification and stock validation.
  - `/pharmacy/inventory`: Pharmacy stock management data table with low-stock warnings and expiry alerts.

---

### Wave 7: Laboratory Orders, Diagnostics & Results

#### Backend (`apps/api`)

- **Modules:** `modules/laboratory/`
- **Endpoints:**
  - `POST /api/v1/lab/orders`: Clinician creates lab test orders (`cln_lab_orders`).
  - `GET /api/v1/lab/worklist`: Lab technician worklist (pending collection, processing, completed).
  - `POST /api/v1/lab/orders/:id/results`: Technicians record test results (`cln_lab_results`), flags abnormal values against reference ranges.
  - `POST /api/v1/lab/orders/:id/verify`: Pathologist/clinician validates and releases report.

#### Frontend (`apps/web`)

- **Pages & Components:**
  - Lab Order Picker inside Consultation Desk.
  - `/laboratory/worklist`: Technician test processing table with specimen barcode tracking.
  - `/laboratory/results/:orderId`: Result entry form with automated out-of-range highlighting (amber/red).
  - Printable Lab Report preview with clinic header and verification signature block.

---

### Wave 8: Billing, Tariffs, Invoices & Cashier POS

#### Backend (`apps/api`)

- **Modules:** `modules/billing/`
- **Endpoints:**
  - `GET /api/v1/billing/tariffs`: Clinic procedure and consultation rate cards.
  - `POST /api/v1/billing/invoices`: Generate itemized patient invoice from encounter, lab orders, and pharmacy dispenses (`cln_invoices`).
  - `POST /api/v1/billing/invoices/:id/submit`: Immutably submit invoice (`doc_status: 1`).
  - `POST /api/v1/billing/invoices/:id/payments`: Record cashier payment (cash, UPI, credit card, net banking).

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/billing/invoices`: Invoices directory with status pills (Draft, Submitted, Paid, Partially Paid, Cancelled).
  - `/billing/invoices/new`: Invoice builder aggregating unbilled consultations, lab tests, and medications with automatic tax calculation.
  - `/billing/cashier`: Cashier POS window for rapid payment collection, change calculator, and receipt printing modal.

---

### Wave 9: Clinic Analytics, OPD Metrics & Executive Dashboard

#### Backend (`apps/api`)

- **Modules:** `modules/analytics/`
- **Endpoints:**
  - `GET /api/v1/analytics/opd-summary`: Daily patient volumes, average wait times, consultation times.
  - `GET /api/v1/analytics/revenue`: Daily, weekly, monthly revenue aggregations categorized by consultation, lab, and pharmacy.
  - `GET /api/v1/analytics/disease-trends`: Top ICD-10 diagnostic trends for epidemiological reporting.

#### Frontend (`apps/web`)

- **Pages & Components:**
  - `/dashboard`: Executive Clinic Dashboard powered by `@elovira/ui` Apache ECharts:
    - KPI Number Cards: Total Patients Today, Active Queue, Revenue Collected, Average Wait Time.
    - Area Chart: 30-day OPD Patient Volume Trend.
    - Bar Chart: Departmental / Clinician Workload Distribution.
    - Donut Chart: Revenue breakdown (Consultations vs. Pharmacy vs. Laboratory).
    - Calendar Heatmap Chart: Annual appointment density heatmap.

---

## 5. Verification & Quality Gates per Wave

Each wave must fulfill the following gates before merging into `develop`:

1. **Zod & Type Verification:** Schemas exported in `@elovira/contracts` and domain models in `@elovira/shared-types`.
2. **Backend Unit & Integration Tests:** Controller validation, service logic, and database repository tests using the PostgreSQL 17 test harness.
3. **Frontend Component & Form Tests:** React Testing Library / Vitest tests for forms and user interactions.
4. **Strict Monorepo Typecheck:** `pnpm typecheck` must pass with **0 errors**.
5. **Code Style:** `pnpm format:check` must pass with **0 errors**.
6. **Git Traceability:** Atomic commits following Conventional Commits (`feat(auth): ...`, `feat(patients): ...`).
