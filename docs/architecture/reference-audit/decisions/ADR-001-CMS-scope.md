# Architecture Decision Record (ADR-001-CMS): Focus Exclusively on Clinic Management System (CMS)

**Document ID:** ADR-001-CMS  
**Date:** 2026-11-09  
**Status:** Accepted  
**Author:** Elovira Architecture Group  

---

## 1. Context & Scope Refinement

Originally, Project Elovira considered an expansive scope covering both an enterprise Clinic Management System (CMS) and a full-scale tertiary Hospital Information System (HIS).

Following executive architectural evaluation and user directive:
> **"no need for his, we are building cms only not his. so keep cms and its related modules only."**

We are scoping Project Elovira strictly as an **Enterprise Clinic Management System (CMS)**.

---

## 2. Decision

1. **HIS Scope Deprecation:** All tertiary inpatient hospital modules (e.g. Inpatient Ward Management, Operating Theatres, Cath Lab, Blood Bank, Daycare Surgery, Intensive Care, Neonatal/Maternity labor wards) are excluded from Project Elovira.
2. **CMS Core Retained & Focused:** The architecture, domain models, database schemas, and frontend interfaces will focus exclusively on outpatient clinics, polyclinics, specialty clinical practices, and diagnostic centers:
   * **Core Clinical Operations:** Patient Registration & Master Patient Index (MPI), Practitioner Roster, Appointment Scheduling & Live OPD Queue Triage, Clinical Encounters, SOAP Examination Notes, Physiological Vitals Tracking, Medical History & Allergies, ICD-10 Diagnoses, and Electronic Prescriptions.
   * **Diagnostics & Ancillary:** Outpatient Laboratory orders & results, Procedure notes.
   * **Clinic Pharmacy & Dispensary:** Outpatient medication dispensing, clinic formulary, batch & expiry management.
   * **Financial & Commercial:** Clinic Tariffs, Consult & Procedure Charge Masters, Invoicing & Cashier shifts, Patient Receipts.
   * **Patient Engagement:** Patient Portal, Digital Consents, Appointments SMS/Email notifications, Follow-ups.
   * **Platform Foundations:** Multi-Tenancy (Clinic chains & branches), Zero-Trust RBAC, Cryptographic Audit chaining, Numbering series (MRN, Token, Invoice), and Telehealth.

---

## 3. Architectural Consequences

1. **Reduced Cognitive & Codebase Overhead:** Eliminates 7,927 lines of complex tertiary hospital SQL and 57 HIS modules from backend planning.
2. **Lean Database Schema:** Focuses PostgreSQL tables on the clean `cln_*` namespace and `core_*` platform tables, drastically speeding up migration runs and query optimization.
3. **Optimized Frontend Experience:** Frontend views focus on fast outpatient physician workflows, rapid OPD queue reception, clear prescription generation, and simplified clinic billing.
4. **Faster Time to Production:** Focuses quality assurance and testing on real-world clinic workflows.
