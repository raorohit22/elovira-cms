# Tenant Isolation & Patient Record Ownership Audit Report

## 1. Multi-Tenant Boundary Findings (`Organization Admin` vs `SuperAdmin`)

### Finding T-01: `UserManagementService` Cross-Tenant `'system'` Leaks (`apps/api/src/modules/iam/services/user-management.service.ts`)
- **Lines 75, 130, 157, 179, 259, 311, 351, 363:** SQL queries contain `OR u.tenant_id = 'system'`, `OR tenant_id = 'system'`, `OR sar.tenant_id = 'system'`.
- **Impact:**
  - `listUsers(tenantId)` exposes `'system'` users (including SuperAdmin `admin@elovira.dev`) to any tenant Organization Admin (`tenant_acme`).
  - `updateRole` / `saveRolePermissionsMatrix` (`L130`, `L259`) permits non-SuperAdmin Org Admins with `iam:roles:create` to edit `system` system roles (including `role_superadmin` or injecting `['*']` into roles)!
  - `listDeletionRequests` & `removeDeletionRequest` allow tenant admins to view/delete `'system'` GDPR erasure requests.

### Finding T-02: Cross-Tenant Role Assignment & Privilege Escalation (`iam.controller.ts` & `iam.service.ts`)
- **`POST /iam/users/assign-role` (`iam.controller.ts:415`):** Does not check whether the caller is `isSuperAdmin` or whether target `user.tenantId === caller.tenantId` or whether `roleId === 'role_superadmin'`. A tenant Org Admin can assign `role_superadmin` to themselves or modify users in other tenants.
- **`POST /iam/roles` & `PATCH /iam/roles/:id`:** Does not prevent a non-SuperAdmin Org Admin (`iam:*`) from minting a role containing `['*']` or SuperAdmin-only permissions (`tenancy:create`).

### Finding T-03: Tenant Isolation Bypass via `$1 = 'system'` String Equality
- **Files:** `backup.service.ts` (`L122, 141, 165, 196`), `audit.service.ts` (`L165`), `connectors.service.ts` (`L117, 176, 306`), `webhook.service.ts` (`L164, 187, 401`), `workspace.repository.ts` (`L23`).
- **Impact:** Because `orgadmin@elovira.dev` and clinical staff are currently seeded in `'system'` tenant alongside platform admin `admin@elovira.dev`, any service checking `WHERE tenant_id = $1 OR $1 = 'system'` treats `orgadmin@elovira.dev` identically to SuperAdmin and leaks other tenants' (`tenant_acme`, `tenant_system`) records!
- **Remediation:** Platform-wide queries (`tenant_id = $1 OR <isSuperAdmin>`) MUST check `Boolean(RequestContext.getUser()?.isSuperAdmin)` explicitly — never `$1 = 'system'`.

### Finding T-04: Unscoped `TenancyController` (`modules/tenancy/tenancy.controller.ts`) & Broken `ImpersonationController`
- **`GET /tenants` & `GET /tenants/:id`:** Guarded only by `tenancy:read` (which `role_member` holds), allowing non-SuperAdmins to enumerate every organization in the platform.
- **`POST /iam/impersonation/start`:** Uses `req.user?.sub || 'usr_superadmin'` (`AuthenticatedUser` uses `.id`), allows non-SuperAdmins (`role_org_admin` via `iam:*`) to start impersonation sessions, and lacks cross-tenant/SuperAdmin target validation.

---

## 2. Patient Ownership (`role_patient` IDOR) Findings

| Controller / Service | Current State | Vulnerability / Remediation Needed |
|---|---|---|
| `PatientPortalController` & `TeleconsultationService` | **PROTECTED** (`resolveAuthorizedPatientId` checks `cln_patients.user_id` for non-staff) | Missing endpoint for patient self-payment on `/patient-invoices` (frontend currently calls `/clinic/invoices/:id/payments` requiring `clinic:invoices:write`). Add ownership-verified `POST /clinic/patient-portal/invoices/:id/pay` under `clinic:portal:write`. |
| `PortalController` (`19-portal`) | **PROTECTED** (`assertPortalAccess` checks `cln_patients.user_id`) | Verify empty stubs (`activeAppointments: []` vs live patient portal) remain intact & ownership-checked. |
| `DocumentsService` (`21-documents`) | **PARTIALLY PROTECTED** (`listDocuments` and `downloadDocumentContent` enforce `assertPatientDocumentAccess`) | Update `DocumentsController` (`GET /patients/:id/documents*`, `GET /documents/:docId/download`) to allow `own:documents:read` via `@RequireAnyPermission('clinic:documents:read', 'own:documents:read')`, and ensure `listRecentDocuments` scopes to `ownPatientId` when caller lacks `clinic:patients:read`. |
| `TeleconsultationController` (`18-teleconsultation`) | **VULNERABLE (CRITICAL)** | `POST /clinic/teleconsultations/prescriptions` uses `clinic:telehealth:write` (held by `Patient`!) allowing any patient to write prescriptions! Must require `clinic:prescriptions:write`. Also enforce patient appointment participant checks on `listSessions`, `getActiveSession`, `postSignal`, `getSignals`, `createSession`. |
| `ConsentController` & `ConsentService` (`27-consent`) | **VULNERABLE (IDOR)** | `GET/POST /clinic/patients/:id/consents` accepts any `:id` with `clinic:consents:*` (`role_patient` has `clinic:consents:*`) without checking `cln_patients.user_id === user.id`. Enforce strict ownership check in `ConsentService`. |
| `AppointmentsController` & `AppointmentsService` (`04-appointments`) | **UNSCOPED FOR `own:appointments:read`** | `role_patient` owns `own:appointments:read`. Allow `@RequireAnyPermission('clinic:appointments:read', 'own:appointments:read')` on `GET /clinic/appointments` & `GET /clinic/appointments/:id` with mandatory server-side filtering / `403 Forbidden` if requesting another patient's appointment. |
| `PackagesController` & `PackagesService` (`30-packages`) | **UNSCOPED FOR `own:packages:read`** | `role_patient` owns `own:packages:read`. Allow `@RequireAnyPermission('clinic:packages:read', 'own:packages:read')` on `GET /clinic/packages` and `GET /clinic/packages/enrollments` with mandatory `patientId === ownPatientId` enforcement for non-staff callers. |
| `Ehr`, `Prescriptions`, `Laboratory`, `Billing`, `Vitals`, `MedicalHistory`, `Procedures` | Staff-only (`clinic:*`) | Keep restricted to authorized clinical staff; verify `role_patient` cannot access any bulk/other-patient route directly (`403 Forbidden`). |
