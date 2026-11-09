# Reusable Enterprise Capabilities Inventory

**Document ID:** AUD-XR-004  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

A core objective of Project Elovira is avoiding code duplication and preventing domain-specific modules from re-inventing generic enterprise capabilities. 

This inventory catalogues the reusable platform building blocks identified in the references that will be extracted into foundational shared services under `apps/api/src/platform/*` and `apps/api/src/core/*`.

---

## 2. Reusable Platform Building Blocks

| Enterprise Capability | Reference Location | Reusable Engine Functionality | Clinical Domain Consumers | Non-Clinical Domain Consumers |
| :--- | :--- | :--- | :--- | :--- |
| **Atomic Numbering Engine** | `src/modules/numbering` | Thread-safe, tenant-partitioned sequential counter generation with prefixing (`{YYYY}-{BRANCH}-{SEQ:5}`). | Patient MRN (`MRN-2026-00001`), Queue tokens (`OPD-A-042`), Lab sample barcodes. | Invoice numbers (`INV-2026-10492`), Purchase orders (`PO-2026-00318`). |
| **Submittable Ledger Engine** | `src/modules/governance` | State machine governing document freezing (`docstatus` 0/1/2), cancel-and-amend workflows, and immutable revisions. | Clinical order bundles, signed prescription authorizations, completed surgical discharge summaries. | Invoices, cashier shift closing vouchers, vendor purchase orders, journal vouchers. |
| **Cryptographic Audit Chaining**| `src/modules/audit` | Forward-linked SHA-256 hash chaining of audit records with tamper-detection verification runners. | Access to Sensitive Personal Data (SPDI), Break-Glass clinical overrides, medical record amendments. | User privilege escalations, financial ledger changes, system configuration modifications. |
| **Transactional Outbox Engine** | `src/modules/outbox` | Guaranteed at-least-once domain event dispatching coupled atomically with PostgreSQL database transactions. | `patient.registered`, `encounter.completed`, `lab_result.accessioned`, `bed.discharged`. | `invoice.submitted`, `payment.received`, `user.invited`. |
| **Omnichannel Notification Waterfall**| `src/modules/notifications` | Prioritized message dispatch (Push $\rightarrow$ WhatsApp $\rightarrow$ SMS $\rightarrow$ Email) with quiet-hours adherence and template interpolation. | Appointment reminders, lab test readiness alerts, critical vitals threshold notifications to doctors. | Password reset links, user invitations, invoice payment receipts. |
| **Field-Level Masking (PermLevels)**| `src/modules/iam` | Dynamic column-level masking (Levels 0-9) during JSON response serialization based on user role assignments. | Masking patient HIV/psychiatric history, masking doctor private phone numbers. | Masking staff compensation/payroll, masking customer bank account numbers. |
| **Distributed Locks & Leases** | `src/modules/collaboration`| Redis-backed distributed mutex locks with heartbeat lease extensions to prevent concurrent write collisions. | Concurrent surgical bed allocation, duplicate pharmacy batch FEFO dispensing. | Concurrent cashier drawer close, concurrent warehouse inventory stock deductions. |
| **Spatial & Geofencing Primitives**| `src/modules/geofencing` | PostGIS spatial queries, Haversine circular perimeter calculations, and ray-casting polygonal containment checks. | Hospital campus perimeter monitoring, emergency ambulance proximity tracking. | Field sales rep territory tracking, asset mobility verification. |

---

## 3. Extraction Blueprint for Elovira

In Elovira:
1. Reusable capabilities will reside strictly inside `apps/api/src/platform/` (infrastructure drivers) and `apps/api/src/core/` (business governance).
2. Domain modules (Patients, Pharmacy, Billing) will inject these services via Dependency Injection interfaces, ensuring high cohesion and low coupling.
