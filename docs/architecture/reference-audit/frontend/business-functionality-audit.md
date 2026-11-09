# Frontend Business Functionality Audit (`react-preclinic`)

**Document ID:** AUD-FE-006  
**Target Repository:** `C:\Users\Administrator\Downloads\preclinic theme\react-preclinic`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This audit assesses the actual functional state of `react-preclinic`. While visually comprehensive and featuring realistic clinical interfaces, the codebase is fundamentally a **static presentation prototype**. None of the views connect to live HTTP endpoints, mutations do not persist across browser reloads, and validation is largely non-existent.

---

## 2. Business Flow Audit Across Clinical Personas

### A. Patient Intake & Registration Workflow
* **Observed UI:** `/add-patient` presents a multi-step form capturing patient demographics, contact details, emergency contacts, blood group, medical history, and photo uploads.
* **Underlying Implementation:**
  * Inputs are uncontrolled or store state in local component memory.
  * No Zod schema validation (e.g. valid phone formats, national ID verification, mandatory date of birth checks).
  * Form submission logs to `console.log` or displays a mock success toast without making a network call.
* **Required Backend Schema Parity (`cln_patients` / `his_patients`):**
  * Needs auto-generated Medical Record Number (MRN).
  * Tenant isolation (`tenant_id`) and organization branch assignment (`branch_id`).
  * Field-level encryption for Sensitive Personal Data (SPDI) under India's DPDP Act.

### B. Outpatient Appointment Scheduling Workflow
* **Observed UI:** `/appointments` renders a FullCalendar grid displaying scheduled visits across time slots, paired with an "Add Appointment" modal.
* **Underlying Implementation:**
  * Calendar events are populated from a static array (`events = [{ id: 1, title: 'Dental Checkup', start: '2026-11-09T10:00:00' }]`).
  * Adding an appointment appends to in-memory state; changes are lost on page refresh.
  * No concurrency control, double-booking prevention, or practitioner availability check.
* **Required Backend Schema Parity (`cln_appointments` / `his_appointments`):**
  * Appointment state machine: `SCHEDULED` $\rightarrow$ `CHECKED_IN` $\rightarrow$ `IN_CONSULTATION` $\rightarrow$ `COMPLETED` / `CANCELLED` / `NO_SHOW`.
  * Integration with practitioner shift rosters (`his_duty_rosters`).
  * Real-time conflict detection via database exclusion constraints.

### C. Live Clinical Queue & Triage Workflow
* **Observed UI:** `/nurse-queue-live` provides a kanban-style queue management board with columns for "Waiting", "In Triage", "With Doctor", and "Completed".
* **Underlying Implementation:**
  * Implemented using `@dnd-kit/core` with drag-and-drop between columns.
  * Dragging a patient card updates local component state without server synchronization.
* **Required Backend Schema Parity (`cln_queue_entries` / `his_opd_queue_tokens`):**
  * Sequential token generation per department (`TOKEN-OPD-001`).
  * WebSocket or Server-Sent Events (SSE) dispatch for multi-terminal status synchronization across nursing stations and waiting-room displays.

### D. Electronic Health Records (EHR) & Consultation Workflow
* **Observed UI:** `/patient-details/$id` renders tabs for Clinical History, Vitals, Diagnoses (ICD-10), Prescriptions, and Lab Results.
* **Underlying Implementation:**
  * Hardcoded medical notes and mock ICD-10 codes.
  * Adding a prescription row updates local component state without drug-drug interaction alerts or dosage verification.
* **Required Backend Schema Parity (`cln_encounters`, `cln_diagnoses`, `cln_prescriptions`):**
  * Strict encounter lifecycle binding (`PLANNED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `FINISHED`).
  * Doctor digital signature and tamper-evident cryptographic audit logs.
  * Drug formulary lookup and allergy cross-matching.

### E. Billing, Tariffs & Cashier Shift Workflow
* **Observed UI:** `/add-invoice` and `/invoices-details` provide itemized billing calculations, tax additions, discounts, and payment method selection.
* **Underlying Implementation:**
  * Calculations run client-side; invoice numbers are randomly generated or static.
  * No integration with cash drawer sessions, daily cashier shifts, or accounts receivable ledgers.
* **Required Backend Schema Parity (`cln_invoices`, `his_cashier_shifts`, `his_customer_accounts`):**
  * Frappe/ERPNext submittable ledger state machine: `Draft (0)` $\rightarrow$ `Submitted/Frozen (1)` $\rightarrow$ `Cancelled (2)` $\rightarrow$ `Amended`.
  * Immutable tax calculation and TPA insurance adjudication workflows (`his_tpa_pre_auths`).

---

## 3. UI/UX Gap & Realignment Strategy

```
Reference Frontend (Mock)                 Target Elovira Production Frontend
┌─────────────────────────┐               ┌──────────────────────────────────────────────┐
│  Uncontrolled Inputs    │               │  React Hook Form + Zod (@elovira/contracts)  │
│  Hardcoded Arrays       │  ──────────>  │  TanStack Query with Tenant-Scoped Cache Keys│
│  Local State Mutations  │               │  Optimistic Mutations with Server Validation │
│  Mock Success Toasts    │               │  Typed RFC 7807 Error Handling via Sonner    │
└─────────────────────────┘               └──────────────────────────────────────────────┘
```

1. **Retain Visual Layouts:** Retain the exact visual presentation, spacing, typography, and color tokens from `react-preclinic`.
2. **Schema Realignment:** Restructure all form inputs and data-table column definitions to match the backend database columns (`cln_*` and `his_*`).
3. **API Contract Binding:** Introduce `@elovira/contracts` to provide compile-time end-to-end type safety between backend NestJS DTOs and frontend TanStack Query hooks.
