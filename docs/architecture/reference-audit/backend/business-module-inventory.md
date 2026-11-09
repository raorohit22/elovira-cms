# Backend Business Module Inventory (`backend`)

**Document ID:** AUD-BE-002  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This inventory audits the three distinct subsystem tiers implemented in the backend reference:
1. **Tier 1: Enterprise Core Universal Modules (37 Modules)** under `src/modules/*`.
2. **Tier 2: Enterprise Clinic Management System (CMS - 28 Modules)** under `src/apps/clinic/*`.
3. **Tier 3: Enterprise Hospital Information System (HIS - 57 Modules)** under `src/apps/his/*`.

---

## 2. Tier 1: Enterprise Core Universal Modules (37 Modules)

These modules provide domain-neutral enterprise foundations inspired by Frappe Framework / Fleetbase:

| Module Name | Path | Core Responsibilities | Key Service / Controller | Database Entity / Tables |
| :--- | :--- | :--- | :--- | :--- |
| **IAM** | `src/modules/iam` | Authentication, JWT sessions, password hashing, API keys, impersonation | `IamService`, `TokenService`, `PolicyEngineService` | `users`, `sessions`, `api_keys`, `password_resets` |
| **Tenancy** | `src/modules/tenancy` | Multi-tenant organization boundaries, subscription plans, tenant domains | `TenancyService`, `TenancyController` | `tenants`, `tenant_domains`, `tenant_subscriptions` |
| **Audit** | `src/modules/audit` | Cryptographic SHA-256 forward-linked audit hash chaining | `AuditService`, `AuditController` | `audit_logs`, `audit_hash_chains` |
| **Outbox** | `src/modules/outbox` | Transactional outbox pattern for reliable domain event dispatching | `OutboxService`, `OutboxWorker` | `outbox_events` |
| **Events** | `src/modules/events` | Redis pub/sub and in-process asynchronous domain event bus | `EventsService` | Redis channels, `event_subscriptions` |
| **Jobs** | `src/modules/jobs` | Queue infrastructure, background workers, scheduled cron pipelines | `JobsService`, `JobWorker` | `job_definitions`, `job_executions` |
| **Governance**| `src/modules/governance`| Submittable & amendable ledger state machine (Frappe docstatus 0/1/2) | `GovernanceService` | `document_states`, `amendment_logs` |
| **Numbering** | `src/modules/numbering` | Thread-safe atomic sequential identifier generation (MRN, INV, APPT) | `NumberingService` | `numbering_series`, `numbering_counters` |
| **Security-Ops**| `src/modules/security-ops`| Impossible travel velocity checks, IP blacklisting, device fingerprinting | `SecurityOpsService` | `security_events`, `ip_blocklist` |
| **Files** | `src/modules/files` | S3/MinIO and local object storage adapters, signed upload URLs | `FilesService` | `file_records`, `file_attachments` |
| **Webhooks** | `src/modules/webhooks` | HMAC-SHA256 signed outbound webhooks with exponential retries | `WebhooksService` | `webhook_endpoints`, `webhook_deliveries` |

*(Additional core modules audited: Workflows, Settings, Hierarchy, Metadata, Primitives, Teams, Tasks, Collaboration, Notifications, Scheduling, Localization, Branding, Search, ReferenceData, DataExchange, Reporting, Documents, Connectors, Backup, Plugins, Trash, Comments, Migrations, History).*

---

## 3. Tier 2: Clinic Management System (CMS - 28 Feature Modules)

Organized under `src/apps/clinic/modules/*`, each module provides a focused outpatient clinical capability:

| Module Number & Name | Directory | Primary Controller | Primary Service | Primary Tables |
| :--- | :--- | :--- | :--- | :--- |
| `01-dashboard` | `01-dashboard` | `DashboardController` | `DashboardService` | Aggregates metrics from clinical tables |
| `02-patient-registration` | `02-patient-registration` | `PatientRegistrationController` | `PatientRegistrationService` | `cln_patients`, `cln_contacts` |
| `03-patient-directory` | `03-patient-directory` | `PatientDirectoryController` | `PatientDirectoryService` | `cln_patients` |
| `04-appointments` | `04-appointments` | `AppointmentsController` | `AppointmentsService` | `cln_appointments` |
| `05-queue` | `05-queue` | `QueueController` | `QueueService` | `cln_queue_entries` |
| `06-practitioners` | `06-practitioners` | `PractitionersController` | `PractitionersService` | `cln_practitioners` |
| `07-encounters` | `07-encounters` | `EncountersController` | `EncountersService` | `cln_encounters` |
| `08-ehr` | `08-ehr` | `EhrController` | `EhrService` | `cln_observations`, `cln_clinical_notes` |
| `09-vitals` | `09-vitals` | `VitalsController` | `VitalsService` | `cln_vitals` |
| `10-medical-history` | `10-medical-history` | `MedicalHistoryController` | `MedicalHistoryService` | `cln_medical_history`, `cln_allergies` |
| `11-diagnoses` | `11-diagnoses` | `DiagnosesController` | `DiagnosesService` | `cln_diagnoses` (ICD-10) |
| `12-prescriptions` | `12-prescriptions` | `PrescriptionsController` | `PrescriptionsService` | `cln_prescriptions`, `cln_prescription_items` |
| `13-laboratory` | `13-laboratory` | `LaboratoryController` | `LaboratoryService` | `cln_lab_tests`, `cln_lab_orders` |
| `14-pharmacy` | `14-pharmacy` | `PharmacyController` | `PharmacyService` | `cln_pharmacy_items`, `cln_pharmacy_batches` |
| `15-procedures` | `15-procedures` | `ProceduresController` | `ProceduresService` | `cln_procedures` |
| `16-billing` | `16-billing` | `BillingController` | `BillingService` | `cln_invoices`, `cln_invoice_items` |
| `17-tariffs` | `17-tariffs` | `TariffsController` | `TariffsService` | `cln_tariffs`, `cln_service_rates` |
| `18-teleconsultation` | `18-teleconsultation` | `TeleconsultationController` | `TeleconsultationService` | `cln_telehealth_sessions` |
| `19-portal` | `19-portal` | `PortalController` | `PortalService` | Patient self-service read access |
| `20-notifications` | `20-notifications` | `NotificationsController` | `NotificationsService` | Dispatches SMS/Email to patients |
| `21-documents` | `21-documents` | `DocumentsController` | `DocumentsService` | `cln_documents` |
| `22-clinical-forms` | `22-clinical-forms` | `ClinicalFormsController` | `ClinicalFormsService` | `cln_form_definitions`, `cln_form_submissions`|
| `23-follow-up` | `23-follow-up` | `FollowUpController` | `FollowUpService` | `cln_follow_ups` |
| `24-staff` | `24-staff` | `StaffController` | `StaffService` | `cln_staff_profiles` |
| `25-branches` | `25-branches` | `BranchesController` | `BranchesService` | `cln_branches` |
| `26-reports` | `26-reports` | `ReportsController` | `ReportsService` | Analytical query definitions |
| `27-consent` | `27-consent` | `ConsentController` | `ConsentService` | `cln_patient_consents` |
| `28-terminology` | `28-terminology` | `TerminologyController` | `TerminologyService` | SNOMED CT / ICD-10 lookups |

---

## 4. Tier 3: Hospital Information System (HIS - 57 Modules)

Implemented under `src/apps/his/modules/*` and wired into `HisModule`, representing complex tertiary hospital capabilities:

1. **Inpatient Department (IPD) Core:** `ward-management` (visual bed boards, bed occupancy rates), `nursing-station` (shift handovers, vitals alerts), `discharge-management` (clearances, summaries).
2. **Procedural Suites & Critical Care:** `operation-theatre` (surgical case scheduling, anesthesia logs), `cath-lab` (coronary interventions, device implants), `blood-bank` (donor screening, cross-matching, blood unit inventory).
3. **Diagnostics & Imaging:** `laboratory-management` (specimen accessioning, analyzer feeds), `ris-pacs` (DICOM metadata, radiology reporting).
4. **Specialty Clinics:** `diabetes-care` (glycemic logs), `maternity-neonatal` (labor logs, APGAR scores), `daycare-management`, `medical-camp-management`.
5. **Healthcare Finance & RCM:** `billing-and-invoicing`, `revenue-cycle-tpa` (insurance pre-authorizations, claims adjudication), `cashier-shifts`, `tax-configurations`, `accounts-receivable`, `accounts-payable`, `ledger`.
6. **Supply Chain & Stock:** `stock-management`, `pharmacy-management` (narcotics log, FEFO batch allocations), `inventory-management`, `purchase-management`, `supplier-management`.
7. **Interoperability & Governance:** `abdm-india` (ABHA M1/M2/M3), `fhir-and-hl7` (FHIR R4 Patient bundles, HL7 v2 ER7 messages), `drug-safety` (interaction checks), `role-based-access` (Break-Glass emergency protocols).

---

## 5. Scope Recommendation for Elovira Initial Release

Rather than deploying all 57 HIS modules simultaneously on Day 1, Elovira should adopt a **Wave-Based Implementation**:
* **Wave 1 (Foundation):** Core Platform (IAM, Tenancy, Audit, Outbox, Numbering) + Core Clinical Workflows (Patients, Practitioners, Appointments, Encounters, Vitals, Prescriptions, Basic Billing).
* **Wave 2 (Diagnostics & Pharmacy):** Laboratory Management, Pharmacy Inventory (Batch/FEFO), Formularies.
* **Wave 3 (Inpatient & Advanced):** Ward Bed Management, Nursing Stations, Discharge Clearances, Insurance/TPA Claims, ABDM Integration.
