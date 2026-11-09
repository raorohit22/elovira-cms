# Frontend-to-Backend Feature Mapping Matrix

**Document ID:** AUD-XR-001  
**Target Codebases:** `react-preclinic` (Frontend) & `backend` (Backend)  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This document establishes the end-to-end integration mapping between user-facing frontend routes in `react-preclinic` (migrated to `react-router-dom`) and corresponding REST API controllers, services, and PostgreSQL database tables in the `backend`.

---

## 2. Core Operational Mapping Matrix

| Functional Capability | Frontend Route (`react-router-dom`) | Backend Controller & Endpoint | Backend Service | Primary Database Tables | Parity & Integration Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User Authentication** | `/auth/login` | `POST /api/v1/iam/login` | `IamService` / `TokenService` | `users`, `sessions` | **Direct Parity:** Frontend login form maps to JWT token endpoint. |
| **Token Refresh** | Background interceptor | `POST /api/v1/iam/refresh-token` | `TokenService` | `sessions` | **Direct Parity:** Refresh token rotation supported in backend. |
| **Admin Dashboard** | `/dashboard` | `GET /api/v1/clinic/dashboard/metrics` | `DashboardService` | Aggregates from `cln_*` tables | **Schema Adaptation Needed:** UI mock cards map to `ClinicDashboardMetrics`. |
| **Patient Directory** | `/patients` | `GET /api/v1/clinic/patients` | `PatientDirectoryService` | `cln_patients` | **Direct Parity:** Search, pagination, and status filters supported. |
| **Patient Registration** | `/patients/new` | `POST /api/v1/clinic/patients` | `PatientRegistrationService` | `cln_patients`, `cln_contacts` | **Schema Adaptation Needed:** Frontend form must produce `CreatePatientDto`. |
| **Patient 360 Chart** | `/patients/:id` | `GET /api/v1/clinic/patients/:id` | `PatientDirectoryService` | `cln_patients`, `cln_encounters` | **Direct Parity:** Unified EHR tab queries child encounter summaries. |
| **Patient Vitals Chart**| `/patients/:id/vitals` | `GET /api/v1/clinic/vitals/patient/:id`| `VitalsService` | `cln_vitals` | **Direct Parity:** Time-series query binds directly to ECharts `LineChart`. |
| **Master Calendar** | `/appointments` | `GET /api/v1/clinic/appointments` | `AppointmentsService` | `cln_appointments` | **Direct Parity:** Date range queries map to FullCalendar event sources. |
| **Appointment Booking**| `/appointments/new` | `POST /api/v1/clinic/appointments` | `AppointmentsService` | `cln_appointments` | **Direct Parity:** Booking form creates appointment record. |
| **Live OPD Queue Board**| `/clinical/queue` | `GET /api/v1/clinic/queue` | `QueueService` | `cln_queue_entries` | **Direct Parity:** Queue status transitions map to `@dnd-kit` columns. |
| **Clinical Consultation**| `/clinical/encounters/:id`| `POST /api/v1/clinic/encounters/:id/finish`| `EncountersService` | `cln_encounters`, `cln_observations` | **Direct Parity:** SOAP notes and encounter finish map directly. |
| **Prescription Writer** | Embedded in encounter | `POST /api/v1/clinic/prescriptions` | `PrescriptionsService` | `cln_prescriptions`, `cln_prescription_items` | **Direct Parity:** Multi-row prescription creation supported. |
| **Formulary / Pharmacy**| `/pharmacy/medicines` | `GET /api/v1/clinic/pharmacy/items` | `PharmacyService` | `cln_pharmacy_items`, `cln_pharmacy_batches` | **Direct Parity:** Stock levels, categories, and batch expiry tracking map. |
| **Invoice Directory** | `/billing/invoices` | `GET /api/v1/clinic/billing/invoices` | `BillingService` | `cln_invoices` | **Direct Parity:** Invoice lists with payment statuses and balances. |
| **Create Invoice** | `/billing/invoices/new` | `POST /api/v1/clinic/billing/invoices` | `BillingService` | `cln_invoices`, `cln_invoice_items` | **Direct Parity:** Line-item calculations and submittable ledger state. |
| **Invoice Voucher View**| `/billing/invoices/:id` | `GET /api/v1/clinic/billing/invoices/:id` | `BillingService` | `cln_invoices`, `cln_invoice_items` | **Direct Parity:** Itemized receipt and tax summary view. |
| **RBAC Permissions** | `/admin/permissions` | `GET /api/v1/iam/roles` | `PolicyEngineService` | `roles`, `role_permissions` | **Direct Parity:** Role-permission matrix maps to RBAC tables. |
| **Organization Settings**| `/admin/organization` | `GET /api/v1/tenancy/current` | `TenancyService` | `tenants`, `tenant_domains` | **Direct Parity:** Tenant branding and company profile. |

---

## 3. End-to-End Contract Generation Strategy

To ensure zero drift between frontend views and backend endpoints:
1. All API request DTOs and response envelopes will be authored as **Zod schemas** in `packages/contracts`.
2. Backend NestJS controllers will validate incoming bodies against these schemas.
3. Frontend TanStack Query mutation hooks will infer TypeScript input/output types directly from the same schemas.
