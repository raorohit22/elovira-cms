# Module Dependency Matrix & Communication Rules

**Document ID:** AUD-XR-002  
**Target Codebases:** Elovira Architecture Group  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

In an Enterprise Modular Monolith, the greatest hazard is architectural decay through circular dependencies, unconstrained cross-module SQL joins, and tight coupling. 

This document defines the dependency direction, permissible communication paths, and forbidden coupling patterns between Elovira modules.

---

## 2. Layered Dependency Direction

Modules must strictly obey unidirectional dependency flow:

```
[Level 4: Integrations & External Gateways] (ABDM, Payment Gateways, SMS)
                    │
                    ▼
[Level 3: Domain Business Modules] (Patients, Appointments, Encounters, Pharmacy, Billing)
                    │
                    ▼
[Level 2: Core Platform Capabilities] (Identity, Tenancy, RBAC, Organizations, Audit, Outbox)
                    │
                    ▼
[Level 1: Shared Infrastructure Primitives] (Database Service, Redis, Logging, Cryptography)
```

### Invariants:
1. **Never Depend Upward:** Level 1 (Infrastructure) and Level 2 (Core Platform) must never import or reference Level 3 (Domain Business Modules).
2. **Horizontal Decoupling:** Level 3 modules (e.g. `PatientManagement` and `Billing`) must not import each other's internal persistence entities or repositories.
3. **Cross-Module Communication:** Must occur via:
   * **Synchronous:** Strongly typed Application Service Interfaces (`IPatientLookupService`).
   * **Asynchronous:** Domain Events dispatched through the Transactional Outbox and Event Bus (`EventsModule`).

---

## 3. Cross-Module Communication Matrix

| Source Module | Target Module | Permitted Communication Type | Permitted Contract / Event | Forbidden Action |
| :--- | :--- | :--- | :--- | :--- |
| **Appointments** | **Patients** | Synchronous Application Service | `IPatientLookup.getPatientSummary(patientId)` | Direct SQL join onto `cln_patients` table |
| **Encounters** | **Appointments** | Synchronous Application Service | `IAppointmentService.updateStatus(apptId, 'IN_CONSULTATION')` | Direct update on `cln_appointments` |
| **Encounters** | **Prescriptions** | Internal Domain Orchestration | `PrescriptionService.createPrescription(dto)` | N/A (within clinical bounded context) |
| **Encounters** | **Billing** | Asynchronous Domain Event | Event `encounter.completed` $\rightarrow$ Outbox | Direct invoice insertion inside clinical transaction |
| **Billing** | **Audit** | Asynchronous Event / Direct Port | `AuditService.recordAuditEntry(event)` | Modifying audit log records |
| **Pharmacy** | **Stock** | Synchronous Transaction | `StockManagementService.deductBatchAllocation(batchId, qty)` | Direct SQL update on warehouse stock levels |
| **ABDM Integration**| **Patients** | Application Service Facade | `PatientService.linkAbhaProfile(patientId, abhaData)` | External gateway directly mutating patient records |

---

## 4. Architectural Enforcement Mechanisms

1. **ESLint Boundary Rules:** Monorepo ESLint configuration (`@elovira/config-eslint`) will enforce strict `import/no-restricted-paths` preventing unauthorized cross-module imports.
2. **Database Schema Isolation:** In PostgreSQL, cross-module foreign keys are permitted for referential integrity, but cross-module mutations are restricted to the owning module's repository.
3. **Circular Dependency Detection:** CI pipeline incorporates automated dependency-cruiser validation to instantly fail pull requests introducing circular references.
