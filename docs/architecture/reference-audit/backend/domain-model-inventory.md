# Backend Domain Model & Healthcare Lifecycle Inventory (`backend`)

**Document ID:** AUD-BE-003  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This inventory documents the core domain entities, value objects, lifecycle state machines, and transactional invariants implemented in the backend reference. It maps the four primary healthcare domain lifecycles:
1. The Patient Lifecycle (Registration $\rightarrow$ MPI Deduplication $\rightarrow$ Merging)
2. The Outpatient Encounter Lifecycle (Booking $\rightarrow$ Triage $\rightarrow$ Doctor Consultation $\rightarrow$ Prescription)
3. The Inpatient Ward & Surgical Lifecycle (Admission $\rightarrow$ Bed Allocation $\rightarrow$ OT $\rightarrow$ Discharge)
4. The Financial & Invoicing Lifecycle (Charges $\rightarrow$ Submittable Invoice $\rightarrow$ TPA Claim $\rightarrow$ Reconciliation)

---

## 2. Core Healthcare Domain Entities

### A. Patient Entity (`cln_patients` / `his_patients`)
* **Identity:** `id` (UUID), `tenant_id` (UUID), `mrn` (Medical Record Number, unique per tenant).
* **Demographics:** `first_name`, `last_name`, `dob` (Date), `gender`, `blood_group`, `marital_status`.
* **Contact & Identifiers:** `phone`, `email`, `national_id`, `abha_id` (ABDM 14-digit Ayushman Bharat Health Account), `address` (JSONB).
* **Invariants:** 
  * `mrn` must be strictly unique within an organization tenant (`UNIQUE (tenant_id, mrn)`).
  * Direct updates to patient demographics require an immutable audit trail (`audit_logs`).
  * Deduplication algorithm checks phonetic match (Soundex / Metaphone) on name + phone + DOB before registration (`mpi-deduplication`).

### B. Appointment Entity (`cln_appointments` / `his_appointments`)
* **State Machine:**
  ```
  [REQUESTED] ──> [SCHEDULED] ──> [CHECKED_IN] ──> [IN_CONSULTATION] ──> [COMPLETED]
                        │               │
                        └──> [CANCELLED]└──> [NO_SHOW]
  ```
* **Attributes:** `id`, `tenant_id`, `patient_id`, `practitioner_id`, `department_id`, `slot_start`, `slot_end`, `status`, `cancellation_reason`.
* **Invariants:**
  * No double-booking for the same practitioner across overlapping time intervals (`EXCLUDE USING GIST`).
  * Appointments can only transition to `IN_CONSULTATION` if the patient is marked `CHECKED_IN`.

### C. Clinical Encounter Entity (`cln_encounters` / `his_encounters`)
* **Attributes:** `id`, `tenant_id`, `patient_id`, `practitioner_id`, `appointment_id`, `encounter_type` (`AMBULATORY`, `EMERGENCY`, `INPATIENT`), `started_at`, `ended_at`, `status`.
* **Child Entities:**
  * **Vitals (`cln_vitals`):** `temperature_c`, `systolic_bp`, `diastolic_bp`, `heart_rate_bpm`, `respiratory_rate_bpm`, `spo2_percent`, `bmi`.
  * **Diagnoses (`cln_diagnoses`):** `icd10_code`, `description`, `diagnosis_type` (`PRIMARY`, `SECONDARY`, `DIFFERENTIAL`).
  * **Prescriptions (`cln_prescriptions`):** Header linked to child prescription items (`cln_prescription_items`: `drug_name`, `dosage`, `frequency`, `duration_days`, `instructions`).
  * **Observations & Notes (`cln_observations`):** Chief complaint, subjective examination, objective findings, assessment, and plan (SOAP format).

### D. Inpatient Admission Entity (`his_admissions`)
* **State Machine:**
  ```
  [ADMISSION_ORDERED] ──> [BED_ASSIGNED] ──> [ADMITTED] ──> [DISCHARGE_REQUESTED] ──> [DISCHARGED]
  ```
* **Attributes:** `id`, `tenant_id`, `patient_id`, `attending_physician_id`, `ward_id`, `bed_id`, `admission_date`, `discharge_date`, `admission_type` (`PLANNED`, `EMERGENCY`).
* **Bed Allocation (`his_bed_allocations`):**
  * Tracks occupancy: `VACANT`, `OCCUPIED`, `MAINTENANCE`, `ISOLATION`.
  * Invariant: A bed can only have one active allocation (`ended_at IS NULL`) at any given millisecond.

### E. Billing & Invoicing Entity (`cln_invoices` / `his_invoices`)
* **Submittable State Machine (Frappe / ERPNext Standard):**
  ```
  [DRAFT (0)] ──(Submit)──> [SUBMITTED / FROZEN (1)] ──(Cancel)──> [CANCELLED (2)]
                                                                           │
                                                                   (Amend) ▼
                                                            [AMENDED SUCCESSOR (0)]
  ```
* **Attributes:** `id`, `tenant_id`, `invoice_number`, `patient_id`, `encounter_id`, `subtotal`, `tax_amount`, `discount_amount`, `grand_total`, `paid_amount`, `balance_amount`, `docstatus`.
* **Invariants:**
  * Once `docstatus = 1` (Submitted), financial amounts cannot be updated. Modifications require explicit cancellation and amendment.
  * `grand_total` must equal `subtotal + tax_amount - discount_amount` with zero floating point drift (enforced using PostgreSQL `NUMERIC(14,2)`).

---

## 3. Cross-Module Transaction Boundaries

The backend implements strict transaction orchestration across clinical events:

1. **The Encounter Close Transaction:**
   * Transition `cln_encounters` to `FINISHED`.
   * Freeze associated prescriptions and diagnoses.
   * Generate unbilled line items in `cln_invoice_items`.
   * Dispatch domain event `encounter.completed` to the Outbox for notification triggers.
2. **The Inpatient Discharge Clearance Transaction:**
   * Validate that all pending pharmacy medication orders are either administered or returned to stock.
   * Validate that all diagnostic laboratory orders have final accessioned results.
   * Validate that the inpatient hospital invoice is fully settled or covered by approved TPA pre-authorization (`balance_amount <= 0`).
   * Transition bed allocation status from `OCCUPIED` to `MAINTENANCE` (triggering housekeeping alert).
   * Transition admission record to `DISCHARGED`.

---

## 4. Elovira Domain Alignment Strategy

In Elovira:
* All domain entities will be defined as typed TypeScript interfaces and Zod schemas in `packages/contracts` and `packages/shared-types`.
* Domain invariants will be encapsulated inside pure domain services and entities rather than scattered across controllers or raw SQL queries.
