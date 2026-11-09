# Elovira CMS Relational Schema Design & Entity Relationships

**Document ID:** DOC-DB-002  
**Category:** Persistence & Data Modeling  
**Status:** Approved & Implemented  
**Date:** 2026-11-09

---

## 1. Schema Namespaces & Conventions

The Elovira database schema is strictly partitioned into two logical namespaces:

1. **`core_*` / Unprefixed:** Universal platform foundations (`tenants`, `tenant_domains`, `users`, `roles`, `role_permissions`, `user_roles`, `sessions`, `audit_logs`, `outbox_events`, `numbering_series`).
2. **`cln_*`:** Outpatient Clinic Management System business domains.

### Naming Conventions:

- **Tables:** Plural `snake_case` (e.g. `cln_patients`, `cln_appointments`, `cln_invoices`).
- **Primary Keys:** `VARCHAR(64)` for deterministic UUIDs/IDs or `UUID` with `gen_random_uuid()`.
- **Foreign Keys:** Single singular reference column: `patient_id`, `practitioner_id`, `encounter_id`.
- **Timestamps:** `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`.

---

## 2. Entity-Relationship Architecture (CMS Core)

```
       tenants
          │
          ├──────────────┐
          ▼              ▼
     cln_branches      users
          │              │
          ▼              ▼
    cln_patients   cln_practitioners
          │              │
          ├──────────────┼───────────────────────────┐
          │              │                           │
          ▼              ▼                           ▼
    cln_appointments  cln_queue_entries        cln_tariffs
          │
          ▼
    cln_encounters
          │
          ├──> cln_vitals
          ├──> cln_diagnoses (ICD-10)
          ├──> cln_prescriptions ──> cln_prescription_items
          ├──> cln_lab_orders    ──> cln_lab_order_items
          └──> cln_invoices      ──> cln_invoice_items ──> cln_invoice_payments
```

---

## 3. Database Table Catalog (All 28 CMS Modules)

| Table Name               | Primary Responsibilities        | Key Columns                                                      | Indexes & Constraints                                                       |
| :----------------------- | :------------------------------ | :--------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `tenants`                | Organization root partitions    | `id`, `name`, `slug`, `plan`, `currency`                         | Unique `slug`.                                                              |
| `users`                  | Platform accounts & credentials | `id`, `tenant_id`, `email`, `password_hash`                      | Unique `(tenant_id, email)`.                                                |
| `cln_branches`           | Physical clinic locations       | `id`, `tenant_id`, `name`, `code`                                | Unique `(tenant_id, code)`.                                                 |
| `cln_patients`           | Master Patient Index (MPI)      | `id`, `tenant_id`, `mrn`, `name`, `dob`, `phone`                 | Unique `(tenant_id, mrn)`. B-Tree on phone and name.                        |
| `cln_practitioners`      | Clinicians & specialty rates    | `id`, `tenant_id`, `specialty`, `license_number`                 | Unique `(tenant_id, license_number)`.                                       |
| `cln_appointments`       | Scheduled patient visits        | `id`, `tenant_id`, `slot_start`, `slot_end`, `status`            | Composite index on `(tenant_id, practitioner_id, slot_start)`.              |
| `cln_queue_entries`      | Live OPD queue board            | `id`, `tenant_id`, `token_number`, `status`, `priority`          | Partial index on active status.                                             |
| `cln_encounters`         | Outpatient visits & SOAP notes  | `id`, `tenant_id`, `encounter_number`, `status`                  | Unique `(tenant_id, encounter_number)`.                                     |
| `cln_vitals`             | Physiological measurements      | `id`, `tenant_id`, `systolic_bp`, `spo2_percent`                 | Time-series composite index on `(tenant_id, patient_id, recorded_at DESC)`. |
| `cln_diagnoses`          | ICD-10 clinical diagnoses       | `id`, `tenant_id`, `icd10_code`, `diagnosis_type`                | Index on `(tenant_id, patient_id)`.                                         |
| `cln_prescriptions`      | Electronic prescription headers | `id`, `tenant_id`, `prescription_number`                         | Unique `(tenant_id, prescription_number)`.                                  |
| `cln_prescription_items` | Medication dosage & frequency   | `id`, `prescription_id`, `medication_name`, `dosage`             | Cascade delete on prescription delete.                                      |
| `cln_lab_tests`          | Diagnostic test catalogue       | `id`, `tenant_id`, `code`, `name`, `standard_price`              | Unique `(tenant_id, code)`.                                                 |
| `cln_lab_orders`         | Laboratory orders & results     | `id`, `tenant_id`, `order_number`, `status`                      | Unique `(tenant_id, order_number)`.                                         |
| `cln_pharmacy_items`     | Formulary inventory catalogue   | `id`, `tenant_id`, `sku`, `name`, `total_stock`                  | Unique `(tenant_id, sku)`.                                                  |
| `cln_pharmacy_batches`   | FEFO lot & expiry tracking      | `id`, `tenant_id`, `item_id`, `batch_number`, `expiry_date`      | FEFO index on `(tenant_id, item_id, expiry_date ASC)`.                      |
| `cln_tariffs`            | Master pricing & charge card    | `id`, `tenant_id`, `code`, `name`, `standard_rate`               | Unique `(tenant_id, code)`.                                                 |
| `cln_invoices`           | Patient financial vouchers      | `id`, `tenant_id`, `invoice_number`, `doc_status`, `grand_total` | Unique `(tenant_id, invoice_number)`. Submittable docstatus.                |
| `cln_invoice_payments`   | Cashier transaction receipts    | `id`, `tenant_id`, `invoice_id`, `amount`, `payment_method`      | Foreign key to invoice.                                                     |
| `audit_logs`             | SHA-256 audit hash chain        | `id`, `tenant_id`, `action`, `prev_hash`, `curr_hash`            | Immutable chronological chain.                                              |
| `numbering_series`       | Sequential atomic counters      | `id`, `tenant_id`, `series_key`, `prefix`, `current_value`       | Unique `(tenant_id, series_key)`.                                           |
