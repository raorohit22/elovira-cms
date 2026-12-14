# Elovira CMS — Enterprise IAM, RBAC, ABAC, ReBAC & Dynamic Role Management: Phase 1 Audit & Phase 2 Architecture Plan

> **Product Scope:** Elovira is a hybrid Multi-Tenant SaaS & Self-Hosted / On-Premises **Clinic Management Software (CMS)**. All proposed database tables, permission keys, data scopes, ReBAC links, Break-Glass rules, and IAM administration workflows strictly serve outpatient clinic operations (zero unrelated HIS inpatient ward/bed/surgery bloat).
>
> **Execution Status:** Strictly read-only audit completed across `apps/api`, `apps/web`, and PostgreSQL `migrations/`. Zero code or database schema files have been altered yet. Phase 3+ implementation begins after reviewing and confirming this architecture.

---

## Executive Summary

Elovira currently operates on a **9-role static RBAC baseline** (`role_superadmin`, `role_org_admin`, `role_doctor`, `role_nurse`, `role_receptionist`, `role_pharmacist`, `role_lab_tech`, `role_patient`, `role_member`) stored in `roles` / `role_permissions` and enforced globally by `DefaultDenyAuthGuard` → `RbacGuard` → `TenantConsistencyGuard` on the backend and `ProtectedRoute` / `filterNavigationSections` on the frontend.

While the fail-closed route skeleton exists, our audit uncovered **severe authorization vulnerabilities, architectural drift, orphaned enterprise IAM engines, and hard-coded role constraints**:

1. **Critical Privilege Escalation & Auth Gaps**: Authenticated users can self-promote to `SuperAdmin` via `PATCH /iam/me` arbitrary JSONB `metadata` merge; `@Public() POST /iam/register` trusts client-supplied `tenantId`; `createRole` / `updateRole` omit granter permission ceilings; `hydrateUser` falls back to legacy `user_roles` when `user_tenant_memberships` are deactivated; `switchTenant` does not revoke prior tokens.
2. **Orphaned & Broken Enterprise Engines**: `PolicyEngineService`, `UserPermissionService`, `FieldPermissionService`, `ImpersonationService`, and `ApiKeyService` exist inside `apps/api/src/modules/iam/` but are disconnected from request guards, rely on pod-local `Map` state, or fail PostgreSQL `ON CONFLICT` due to missing unique constraints (`010_advanced_enterprise_capabilities.sql`). Legacy HIS tables (`067_his_role_based_access.sql`) sit unused.
3. **Clinic IDOR & Endpoint Leaks**: `DoctorPortalController` trusts `@Query('doctorId')` without practitioner ownership checks; `TeleconsultationSignalingGateway` verifies JWT only (no permission or room membership check); `WorkspaceController` (`@SelfService()`) leaks tenant chat contacts/messages; `PublicQueueController` trusts unauthenticated `tenantId` params; `TenancyService` reads `getTenant`/`listTenants` exclusively from memory.
4. **Hardcoded Roles & Frontend Drift**: Frontend navigation and routes (`navigation-sections-*.ts`, `route-policies.ts`, `route-permissions.ts`, `RolesTableView.tsx`) hardcode `role_*` IDs — blocking custom roles like `Senior Doctor`, `Head Nurse`, or `Clinic Manager` — while `DatabaseSeederService.seed()` wipes custom grants on system roles/accounts at every startup. Only **12 of 579** route/feature `.tsx` files inspect permissions, leaving major write/export/sign/dispense actions unguarded UI-side, with widespread permission mismatches between `route-policies.ts` and backend `@RequirePermissions`.
5. **Missing Multi-Location, Department, Relationship & Emergency Controls**: `Header.tsx` stores `selectedBranchId` in local state only (never sent via `X-Branch-Id` or validated against user branch access), zero department or care-team ReBAC scoping exists, and no clinical Break-Glass workflow is active.

---

## Phase 1 — Complete Existing System Audit

### 1.1 Existing Role, Permission Catalog & Seeding Inventory

| Component | File & Line Evidence | Current Behavior | Architectural Discrepancy |
|---|---|---|---|
| **Official Role Registry** | `apps/api/src/modules/iam/constants/system-roles.ts:19-165` | Defines 9 fixed `OFFICIAL_SYSTEM_ROLES` (`role_superadmin`, `role_org_admin`, `role_doctor`, `role_nurse`, `role_receptionist`, `role_pharmacist`, `role_lab_tech`, `role_patient`, `role_member`). | No active flag, role priority, parent role inheritance, or template distinction; mirrored by hardcoded lookups in `apps/web/src/lib/permissions.ts:22-32`, `route-permissions.ts:141-151`, and `RolesTableView.tsx:41-51`. |
| **Permission Catalog API** | `apps/api/src/modules/iam/iam.controller.ts:304-350` | `GET /iam/permissions` returns a **hardcoded TypeScript string array**. | Not backed by PostgreSQL; omits permissions actively enforced by controllers (`iam:manage`, `iam:read`, `iam:impersonate`, `iam:api-keys:read/write`, `security:read/write`, `security_ops:read`, `scheduling:read/write`, `notifications:manage`, `notifications:send`, `metadata:manage`, `primitives:read/write`, `clinic:followup:write`, `clinic:procedures:read`, `clinic:terminology:read`, `clinic:notifications:write`, `clinic:workspace:write`, `files:*`). |
| **Role Matrix Mapper** | `apps/api/src/modules/iam/constants/permission-matrix-catalog.ts:39-177` | Maps modules onto **4 coarse flags** (`create`, `edit`, `delete`, `view`). | Collapses `create` & `edit` into identical `writePermissions` (`L161-163`), lacks granular workflow verbs (`export`, `import`, `approve`, `reject`, `assign`, `reassign`, `cancel`, `sign`, `close`, `reopen`, `verify`, `publish`, `configure`, `refund`), lacks `data_scope`, and omits Security/Scheduling/IAM-Admin modules. |
| **Database Boot Seeder** | `apps/api/src/infrastructure/database/database-seeder.service.ts:112-126, 212-221` | Loops over `OFFICIAL_SYSTEM_ROLES`, executes `DELETE FROM role_permissions WHERE role_id = $1 AND NOT (permission = ANY($2::text[]))`, and deletes non-primary `user_roles` / `user_tenant_memberships` for seeded accounts on **every boot**. | Any permission customization or multi-role assignment applied to system roles/seeded users is erased whenever the API container restarts. |
| **Permission Matching Engine** | `apps/api/src/common/utils/permission-matcher.ts:17-85`<br>`apps/web/src/lib/permissions.ts:46-133` | Exact match + segment-safe colon wildcards (`*`, `clinic:*`, `clinic:patients:*`). | Allow-only model: zero explicit `DENY` precedence, zero `domain.resource.action` dot notation support, zero branch/department/record scope predicates. |

### 1.2 Backend Authorization, Guarding & Security Vulnerabilities

| Severity | Finding | Verified File, Line & Symbol | Exploit / Risk Details |
|---|---|---|---|
| **CRITICAL** | **Self-Promotion to SuperAdmin via `PATCH /iam/me`** | `apps/api/src/modules/iam/iam.controller.ts:146-161` (`updateMe`)<br>`iam.service.ts:307-314` (`updateMyProfile`)<br>`iam.repository.ts:329-352` (`updateSelfProfile`)<br>`iam.repository.ts:222-224` (`hydrateUser`) | `@SelfService() PATCH /iam/me` merges untrusted client `body.metadata` into `users.metadata` (`COALESCE(metadata, '{}'::jsonb) \|\| $4::jsonb`). `hydrateUser()` computes `isSuperAdmin = Boolean(meta.isSuperAdmin) \|\| roles.includes('role_superadmin')` and sets `permissions = ['*']`. Any authenticated user can self-grant `*` platform privileges by sending `{"metadata":{"isSuperAdmin":true}}`. |
| **CRITICAL** | **Client-Controlled `tenantId` on `@Public()` Register** | `apps/api/src/modules/iam/iam.controller.ts:84-90` (`register`)<br>`dtos/register.dto.ts:28-31`<br>`iam.service.ts:82-129` | Unauthenticated registration trusts client-supplied `dto.tenantId`, permitting external registration into `'system'` or any active clinic organization without invitation or domain verification. |
| **CRITICAL** | **Role Privilege Escalation via Create/Update** | `apps/api/src/modules/iam/iam.service.ts:198-207` (`createRole`)<br>`user-management.service.ts:294-296` (`updateRole`)<br>`iam.controller.ts:201, 227, 250, 285` | Role write guards only block `*` and `tenancy:*`. A tenant user holding `iam:roles:create` can grant themselves `iam:manage`, `iam:impersonate`, `users:*`, `backup:*`, `audit:read`, or clinical permissions they do not possess. Additionally, `PATCH`, `DELETE`, and `PUT matrix` on `/iam/roles` check `iam:roles:create` rather than distinct update/delete actions. |
| **CRITICAL** | **Doctor Portal Horizontal IDOR** | `apps/api/src/apps/clinic/modules/doctor-portal/doctor-portal.controller.ts:28-100`<br>`doctor-portal.service.ts:32-82` | All endpoints (`dashboard`, `appointments`, `prescriptions`, `schedule`, `requests`) accept client `@Query('doctorId')` with zero check linking `cln_practitioners.user_id === user.id`. |
| **CRITICAL** | **Telehealth WebSocket Unchecked Upgrade** | `apps/api/src/apps/clinic/modules/teleconsultation/teleconsultation-signaling.gateway.ts:43-124` (`handleUpgrade`, `registerPeer`) | `/ws/telehealth` validates JWT signature (`validateToken`) only — zero check for `clinic:telehealth:read` / `clinic:doctor-portal:read` or room participant ownership, allowing any tenant user (or patient) who guesses a `roomId` to join signaling sessions. |
| **HIGH** | **Deactivated Membership Bypass & Token Non-Revocation on `switchTenant`** | `apps/api/src/modules/iam/repositories/iam.repository.ts:205-218`<br>`iam.service.ts:174-195` (`switchTenant`) | When active `user_tenant_memberships` count is `0`, `hydrateUser` falls back to `user_roles` (`SELECT role_id, tenant_id FROM user_roles WHERE user_id = $1`), re-enabling users whose memberships were deactivated (`is_active = false`). `switchTenant()` mints new credentials without revoking the previous JWT or refresh token. `user_roles` PK (`001:78-86`) also omits `tenant_id`. |
| **HIGH** | **`@SelfService()` Workspace PHI / Staff Exposure** | `apps/api/src/apps/clinic/modules/workspace/workspace.controller.ts:22-55`<br>`workspace.repository.ts:14-89` | `@SelfService()` `chat-contacts` leaks all tenant emails, roles, and statuses; `listMessages` without `peerId` returns every tenant message (`WHERE tenant_id = $1`); `cln_notes` ignores `user_id` ownership. |
| **HIGH** | **Public Kiosk Cross-Tenant Probing & Injection** | `apps/api/src/apps/clinic/modules/queue/public-queue.controller.ts:22-82` | `@Public()` routes accept unauthenticated `?tenantId=` / `body.tenantId`, bypassing `TenantConsistencyGuard`, leaking patient names/priorities on lobby boards and accepting external queue check-ins into any tenant. |
| **HIGH** | **Orphaned & Broken IAM Engines (`Field`, `User`, `Policy`, `Impersonation`, `ApiKey`, `Tenancy`)** | `policy-engine.service.ts:1-26`<br>`user-permission.service.ts:1-160`<br>`field-permission.service.ts:1-144`<br>`impersonation.service.ts:1-96`<br>`tenancy.service.ts:30-100`<br>`010_advanced_enterprise_capabilities.sql:69-94` | • `FieldPermissionService.setRule` (`L64`) `ON CONFLICT` throws Postgres `42P10` due to missing `UNIQUE(tenant_id, role_id, entity_type, field_name)` in `010:69-81` (silently caught), and `filterReadPayload`/`validateWritePayload` read only pod-local `Map` and are never hooked into API responses.<br>• `UserPermissionService` (`user_permissions` also missing unique constraint in `010:84-94`) uses pod-local `Map` and is never invoked by guards or clinic services.<br>• `ImpersonationService` stores sessions in memory without issuing an impersonated JWT or middleware verification.<br>• `ApiKeyService.validateApiKey` is never invoked by `TokenAuthMiddleware` (`token-auth.middleware.ts:30-42`) and queries RLS tables without `bypass_rls`.<br>• `TenancyService.getTenant`/`listTenants` read only from a pod-local `Map` instead of PostgreSQL `tenants`. |
| **HIGH** | **Zero Branch / Department Access Enforcement** | `request-context.ts:18-43`, `token.service.ts:35-85`<br>`024`, `093`, `094` | `cln_branches` and `hr_departments` exist in Postgres, but JWT `TokenPayload`, `RequestContext`, and clinic repositories lack branch/department scoping claims and filters. |
| **MEDIUM** | **Non-Atomic Redis Cache Revisioning & Legacy HIS Schema Bloat** | `iam.service.ts:351-368, 407-430`<br>`067_his_role_based_access.sql:4-61` | `invalidateTenantPermissions` pushes pod-local counter via `redis.set` instead of atomic `INCR`, creating multi-pod stale permission windows. Unused `his_role_definitions`, `his_user_role_assignments`, and `his_break_glass_events` tables exist with zero TypeScript callers. |

### 1.3 Frontend Authorization, Navigation, Routes & Administration UI Discrepancies

1. **Hardcoded Role Locks Blocking Custom Dynamic Roles (`apps/web/src`):**
   - `navigation-sections-clinical.ts:39` (`/` overview): restricts to `['role_superadmin', 'role_org_admin', 'role_member']`.
   - `navigation-sections-clinical.ts:54` (`/nurse-dashboard`), `navigation-sections-clinical.ts:89` (`nursing_ops` section), `route-policies.ts:60`: restrict to `['role_nurse', 'role_org_admin', 'role_superadmin']` — yet sibling routes `/nurse-heart-rate`, `/nurse-blood-pressure`, `/nurse-clinical-notes` match prefix `/nurse-` (`route-policies.ts:74`) with no `requiredRoles` (allowing Doctors to visit `/nurse-heart-rate` directly while blocking `/nurse-dashboard` and hiding the Nursing sidebar section; and locking out custom roles like `Head Nurse` completely).
   - `navigation-sections-clinical.ts:62`, `navigation-sections-admin.ts:56`, `route-policies.ts:82`: lock `/receptionist-dashboard` and `/receptionist-payments` nav entry to `['role_receptionist', 'role_org_admin', 'role_superadmin']`, locking out custom front-desk roles (`Clinic Manager`, `Front Desk Executive`, `Billing Executive`).
   - `route-permissions.ts:140-159` (`resolveDefaultLandingRoute`): iterates a fixed 9-role `priorityOrder`; custom roles have no configurable `landingRoute`.
2. **Route & Action Permission Drift (`route-policies.ts` vs Backend Controllers):**
   - `/roles-and-permissions` (`routes/roles-and-permissions/index.tsx:94`, `RolesTableView.tsx:159`) checks `iam:roles:write`, while `IamController:201,227,250,285` requires `iam:roles:create`.
   - `/delete-account-request` (`route-policies.ts:162`, `navigation-sections-admin.ts:135`) checks `users:write | iam:roles:read`, while `IamController:480` requires `users:read`.
   - `/ban-ip-address-settings`, `/cronjob-settings`, `/currencies-settings`, `/sms-gateways-settings`, `/email-templates-settings`, `/sms-templates-settings` fall through to the `-settings` suffix fallback (`route-policies.ts:174`: `settings:read`), whereas backends require `security:read/write` (`security-ops.controller.ts:23-84`), `scheduling:read/write` (`scheduling.controller.ts:25-86`), `localization:read/write` (`localization.controller.ts`), and `notifications:read/manage` (`notifications.controller.ts:29-63`). Even `role_org_admin` (`system-roles.ts:34-49`) currently lacks `security:*` and `scheduling:*`!
   - `/custom-fields-settings` (`route-policies.ts:168`: `metadata:read`) & `PERMISSION_MATRIX_CATALOG:94` grant `metadata:write`, whereas `CustomFieldsController:21,49,71,82` requires `metadata:manage`. Similarly `NotificationTemplates` require `notifications:manage` (`notifications.controller.ts:29,51,63`), not `notifications:write`.
   - `/clinic/locations` (`route-policies.ts:132`: `clinic:branches:read`) embeds `GeofencingPanel.tsx:42-89`, calling `/primitives/spatial/*` (`primitives:read/write`).
   - `/appointment-report` (`route-policies.ts:156`: `clinic:appointments:read`) calls `/clinic/reports/appointments` (`reports.controller.ts`: `clinic:reports:read`).
   - `/expenses` & `/expense-category` (`route-policies.ts:140-141`) align with `ExpensesController` (`staff.controller.ts:114-159`) in requiring `clinic:staff:read/write` rather than `finance`/`expense` permissions, splitting accounting/expense access from `FinanceController` (`finance.controller.ts:32-95`: `clinic:finance:read/write`).
   - `/clinical/lab-tests` (`routes/clinical/lab-tests/index.tsx:127`) gates `Order Lab Test` on `clinic:encounters:write`, whereas `/clinic/encounters/:id/lab-orders` (`laboratory.controller.ts`) requires `clinic:lab:write` (`role_lab_tech` has button hidden; `role_doctor` sees button and 403s).
   - `/clinical/diabetes-care`, `/clinical/upload-reports`, `/clinical/assessments`, `/clinical/medical-camps`, `/receptionist-payments`, `/finance-accounts/transactions`, `/finance-accounts/payments`, `/clinic/packages` require secondary fetches (`/clinic/patients`, `/clinic/practitioners`, `/clinic/finance/transactions`, `/accounting/*`, `/clinic/reports/export`) whose permissions are not aligned with route entry rules.
   - `/` (`MemberDashboardView.tsx:68-73`) calls `GET /tenants` (`tenancy:read`) whenever `Boolean(user)`, causing immediate 403 errors for every custom role or non-tenancy user landing on `/`.
   - **Broken Links:** `NurseLiveQueue.tsx:113` links to `/queue/display` (actual `/queue-display`) and `NurseLiveQueue.tsx:250` links to `/patient-details/${item.patientId}` (actual `/clinic/patients/patient-details`).
3. **Action Gating Coverage (`12 / 579` `.tsx` files):**
   Only 12 files across `apps/web/src/routes` and `apps/web/src/features` use `<PermissionGate>` or `usePermissions`. `PermissionsHeader.tsx:79-95` (`Save Changes`), `DeleteAccountRequests`, `Invoices`, `Payments`, `ReceptionistPaymentsList`, `NurseLiveQueue`, `EncounterWorkspace`, `EncounterClinicalOrdersPanel`, `LabTestTableView`, `ViewImagingModal`, `DiabetesCareView`, `AssessmentsView`, `MedicalCampsView`, `LeavesTableView`, `LeaveRequestsWidget`, `PharmacistOrdersList`, `PurchaseOrders`, and all Settings views render mutation/export/sign/approve buttons regardless of user permissions.
4. **Branch, Tenant & Administration UI Gaps:**
   - `Header.tsx:148-161` updates `selectedBranchId` in `useEnterpriseContext` (`localStorage`) only; `api-client.ts` sends no `X-Branch-Id`, and React Query cache is never invalidated on branch switch.
   - `useAuthStore.switchTenant` (`store/auth.ts:137-154`) has **0 UI callers** anywhere in `apps/web/src` and fails to clear `selectedBranchId` or refresh tenant branding/dictionary.
   - `/roles-and-permissions` drops `role.isSystem` (`routes/roles-and-permissions/index.tsx:25-32`), fabricates `createdOn`, leaves system roles editable in UI, and drops `status` on PATCH. `/permissions` (`routes/permissions/index.tsx:27-37,109-112`) defaults by role name `"Admin"`, invalidates `["iam"]` instead of `["roles"]`/`["users"]`, and lacks field-level, inheritance, cloning, comparison, override, delegation, and simulator tools.

---

## Phase 2 — Target Enterprise IAM, RBAC, ABAC & ReBAC Architecture

### 2.1 Dynamic Policy Graph

Authorization is resolved dynamically on the backend and mirrored cleanly into the frontend via `GET /iam/me/effective-access`:

```text
User Identity (JWT / API Key) + Active Tenant + Active Branch Context (X-Branch-Id)
  │
  ├─► Context-Scoped Role Assignments (tenant × optional branch × optional dept × [valid_from, valid_until])
  │     └── Controlled Role Inheritance DAG (parent roles with optional include/exclude subsets; cycle-checked)
  ├─► Direct User Permission Overrides (ALLOW or DENY × optional branch/dept × [valid_from, valid_until])
  └─► Active Permission Delegations (delegator subset × optional branch/resource × [valid_from, valid_until])
  │
  ▼
Deterministic 8-Step Evaluation Pipeline
  1. Authentication & Revocation Check (JWT JTI blacklist / M2M API Key hash + RLS context)
  2. Strict Tenant Partition Verification (SuperAdmin platform cross-tenant path isolated from Org Admin)
  3. Temporal & Spatial Assignment Filter (exclude inactive accounts, expired assignments, mismatched branches)
  4. Effective Permission Union (Roles + Inherited Roles + Active Direct ALLOW + Active Delegations)
  5. Explicit DENY Short-Circuit (any matching active DENY overrides ALL grants)
  6. Data Scope, ReBAC & ABAC Evaluation (branch/department membership, care-team/patient/appointment links, lock state)
  7. Break-Glass Emergency Override (clinical read/emergency care only; time-limited, reasoned, patient-bound)
  8. Decision Audit Logging & Field-Level Filtering (HIDDEN | MASKED | READ_ONLY | READ_WRITE)
```

### 2.2 Dynamic Roles & Controlled Inheritance

- **Zero Hardcoded Job Titles:** Roles live in `roles` per tenant (plus global system templates). Administrators can create, rename, activate/deactivate, clone, inherit, and assign any number of roles (`Senior Doctor`, `Head Nurse`, `Clinic Manager`, `Accountant`, `Compliance Auditor`, etc.) with zero code changes.
- **Role Properties:** `id`, `tenant_id`, `code`, `name`, `description`, `is_system` (protects core structural roles `role_superadmin` and `role_org_admin`), `is_template`, `is_active`, `landing_route` (replaces static frontend map), `priority` (resolves default landing dashboard when multiple roles are assigned), `cloned_from_role_id`, `deleted_at`.
- **Safe Inheritance (`iam_role_inheritance`):** `parent_role_id → role_id` supports `inherit_mode` (`'ALL' | 'SELECTED'`) with `included_permissions` / `excluded_permissions` so e.g. `Senior Doctor` inherits Doctor clinical permissions without inheriting administrative rights, or `Clinic Manager` inherits specific Receptionist & Scheduling permissions. Validation enforces **strict DAG acyclicity** and prevents inheriting `role_superadmin` or out-of-tenant permissions.
- **Permission Ceiling Guard:** A non-SuperAdmin user creating, cloning, or modifying a role can never assign permissions above their own effective grant set, and can never attach platform-level `platform.tenant.*` / `*` permissions.

### 2.3 Canonical Permission Taxonomy (`domain.resource.action`) & Alias Bridge

1. **Central Registry (`iam_permissions` table — synced to API & UI):**
   Standardized 3-part dot taxonomy with explicit business verbs (`read`, `list`, `search`, `create`, `update`, `delete`, `export`, `import`, `approve`, `reject`, `assign`, `reassign`, `cancel`, `sign`, `close`, `reopen`, `verify`, `publish`, `configure`, `manage`, `refund`) across CMS domains:
   - `patients.patient.*`, `appointments.appointment.*`, `queue.token.*`
   - `clinical.encounter.*`, `clinical.ehr.*`, `clinical.vitals.*`, `clinical.diagnosis.*`, `clinical.prescription.*`, `clinical.assessment.*`, `clinical.cds.*`, `clinical.diabetes.*`, `clinical.consent.*`, `clinical.document.*`, `clinical.form.*`, `clinical.break_glass.*`
   - `diagnostics.lab_order.*`, `diagnostics.radiology.*`
   - `pharmacy.inventory.*`, `pharmacy.dispense.*`, `pharmacy.purchase_order.*`
   - `billing.invoice.*`, `billing.payment.*`, `billing.package.*`, `billing.tariff.*`
   - `finance.expense.*`, `finance.income.*`, `finance.claim.*`, `finance.ledger.*`
   - `hr.staff.*`, `hr.department.*`, `hr.attendance.*`, `hr.leave.*`, `hr.payroll.*`
   - `organization.branch.*`, `organization.branding.*`, `organization.settings.*`, `organization.localization.*`, `organization.metadata.*`, `organization.backup.*`, `organization.tax.*`
   - `security.ip_rule.*`, `security.alert.*`, `scheduling.job.*`, `primitives.spatial.*`, `reports.analytics.*`
   - `iam.user.*`, `iam.role.*`, `iam.permission.*`, `iam.delegation.*`, `iam.override.*`, `iam.policy.*`, `iam.simulator.execute`, `iam.api_key.*`, `iam.audit.*`, `iam.self.*`
   - `platform.tenant.*` (SuperAdmin exclusive)
2. **Non-Breaking Transition Bridge:**
   `PermissionMatcher` (shared server & client) normalizes dot/colon patterns and consults a deterministic `PERMISSION_ALIAS_MAP` (mapping legacy `clinic:patients:read` ⇄ `patients.patient.read`, `clinic:invoices:write` ⇄ `billing.invoice.{create,update}`, etc.) so existing controller decorators and frontend checks keep working smoothly at every step while migrating to canonical keys.

### 2.4 Data Scopes, ReBAC, ABAC, Field Policies & Break-Glass

- **Data Scopes (`DataScope`):** `PLATFORM`, `TENANT`, `ALL_BRANCHES`, `ASSIGNED_BRANCHES`, `CURRENT_BRANCH`, `ASSIGNED_DEPARTMENTS`, `ASSIGNED_PATIENTS`, `ASSIGNED_APPOINTMENTS`, `CREATED_BY_USER`, `OWN_RECORD`.
  - Requests carry optional `X-Branch-Id` from the Header Branch Switcher; `BranchContextMiddleware` verifies the caller has active branch assignment authorization before pinning `RequestContext.branchId`.
- **ReBAC (`iam_resource_relationships`):** Models explicit assignments (`PRIMARY_DOCTOR`, `CARE_TEAM`, `ASSIGNED_STAFF`, `BRANCH_MANAGER`, `DEPARTMENT_HEAD`) synced from clinical workflows + manual collaboration grants (`valid_until`).
- **ABAC Policies (`iam_abac_policies`):** Declarative rules enforcing contextual conditions (e.g., deny `clinical.encounter.update` when `encounter.status IN ('SIGNED','CLOSED')` unless user holds `clinical.encounter.reopen`; require `CURRENT_BRANCH` scope for front-desk cash reconciliation; mask restricted clinical notes).
- **Field-Level Security (`field_permissions` fixed):** Unique index `(tenant_id, role_id, entity_type, field_name)` + Redis-backed evaluator enforcing `'HIDDEN'`, `'MASKED'`, `'READ_ONLY'`, `'READ_WRITE'` on backend responses/writes and frontend `<FieldGuard>`.
- **CMS Break-Glass (`cln_break_glass_sessions`):** Replaces unused `his_break_glass_events` (`067`). Authorized clinicians (`clinical.break_glass.activate`) can request time-capped (max 120m), single-patient emergency access by entering `emergency_category` + structured justification; triggers real-time notification to Compliance/Org Admin, mandatory post-access review (`PENDING_REVIEW` → `APPROVED` | `FLAGGED`), and `audit_hash_chain` logging. Never permits billing, deletion, bulk export, or IAM edits.

### 2.5 Consolidated Database Schema Plan (Migrations `096+`)

1. **`roles` extensions:** `code`, `is_template`, `is_active`, `landing_route`, `priority`, `cloned_from_role_id`, `deleted_at`.
2. **`iam_permissions`:** Central permission catalog (`key`, `domain`, `module`, `resource`, `action`, `legacy_key`, `sensitivity`, `supports_scope`, `description`).
3. **`role_permissions` extensions:** `data_scope` (`TENANT` default), `conditions JSONB`, `granted_by`, `created_at`.
4. **`iam_user_role_assignments`:** Unified tenant × optional `branch_id` × optional `department_id` × `[valid_from, valid_until]` × `is_active` × `assigned_by` assignment table (synchronized cleanly with legacy `user_roles` & `user_tenant_memberships`, eliminating the inactive-membership bypass fallback).
5. **`iam_role_inheritance`:** Child `role_id`, `parent_role_id`, `inherit_mode` (`ALL` | `SELECTED`), `included_permissions TEXT[]`, `excluded_permissions TEXT[]`, `UNIQUE(tenant_id, role_id, parent_role_id)`.
6. **`iam_user_permission_overrides`:** Explicit user-level `'ALLOW' | 'DENY'`, `data_scope`, optional branch/department, `[valid_from, valid_until]`, mandatory `reason`.
7. **`iam_permission_delegations`:** `delegator_user_id`, `delegatee_user_id`, `permissions TEXT[]`, optional `branch_id`, `department_id`, `resource_type`, `resource_id`, `[valid_from, valid_until]`, `revoked_at`, `reason`.
8. **`iam_resource_relationships` (ReBAC)** & **`iam_abac_policies`**.
9. **`cln_break_glass_sessions`** & **`iam_authorization_audit_logs`** (with `FORCE ROW LEVEL SECURITY` + `app.bypass_rls = 'on'` consistency).
10. **Cleanup:** Add missing unique indexes on `field_permissions` & `user_permissions` (`010`); cleanly drop unused HIS tables from `067_his_role_based_access.sql` (`his_role_definitions`, `his_user_role_assignments`, `his_break_glass_events`).

### 2.6 Enterprise IAM Administration UI Redesign

- **`/roles-and-permissions`:** Role directory with built-in/template/custom indicators, active/inactive toggle, inherited parent tags, active assignee counts, permission counts, **Clone / Duplicate Role**, **Create from Template**, **Inheritance Builder (with cycle validation)**, **Side-by-Side Role Comparison**, and safe reassignment-before-delete.
- **`/permissions`:** Keyed by `roleId` (not name); expandable Domain → Module → Resource tree exposing real granular actions (`read`, `list`, `create`, `update`, `delete`, `export`, `approve`, `sign`, `verify`, `refund`, etc.), per-row **Data Scope selector**, **Inherited vs Direct provenance badges**, **Field-Level Security drawer**, search/filter controls, and system-role protection.
- **`/users`:** Multi-tab Access Workbench drawer per user supporting: (1) Multiple context-scoped Role Assignments (`Role × Branch × Department × Valid From/Until`), (2) Direct Permission `ALLOW`/`DENY` Overrides, (3) Active/Revoked Delegations, and (4) Calculated Effective Access Inspector.
- **`/iam/simulator`:** Interactive **Access Simulator** (select User, Tenant, Branch, Department, Resource/Patient, Action → displays Allowed/Denied decision, winning role/inheritance/delegation, blocking explicit deny, or missing ReBAC/ABAC condition) + **Break-Glass Review & IAM Audit Console**.

---

## Phased Execution & Verification Roadmap

| Phase | Deliverables | Mandatory Exit Verification |
|---|---|---|
| **Phase 3A: Security Hotfixes & Seeder Integrity** | Fix `PATCH /iam/me` escalation (`ProfileUpdateDto` whitelist), harden `POST /iam/register`, eliminate `user_roles` deactivated-membership fallback, revoke tokens on `switchTenant`, atomic Redis `INCR` revisioning, granter ceiling checks in `createRole`/`updateRole`, DB-backed `TenancyService`, fix `DoctorPortal` IDOR, `Telehealth` WS authorization, `Workspace` scoping, `PublicQueue` validation, and non-destructive idempotent `DatabaseSeederService` reconciliation. | Exploit regression tests confirm `401`/`403` on all 8 attack vectors; seeded evaluation accounts authenticate cleanly. |
| **Phase 3B: Migrations & Dynamic Authorization Engine** | Ship SQL migrations `096` & `097`; implement `PermissionRegistryService`, `AuthorizationEngineService` (8-step pipeline), `RoleInheritanceService`, `DelegationService`, `RebacService`, `AbacPolicyEngine`, `FieldPolicyInterceptor`, `BranchContextMiddleware`, `AccessSimulatorService`, and `BreakGlassService`; wire `ApiKeyService` into `TokenAuthMiddleware` and `ImpersonationService` into signed token issuance. | Clean & upgrade DB migration verification; comprehensive Jest unit suite covering inheritance DAG, cycle rejection, `DENY` precedence, expiry, branch/dept scopes, ReBAC, and Break-Glass. |
| **Phase 4: Enterprise IAM Administration UI** | Rebuild `/roles-and-permissions`, `/permissions`, `/users` access workbench, and `/iam/simulator` (<= 300 lines/file, strict TypeScript, accessible Radix UI primitives). | TypeScript build, lint, and Vitest UI tests covering cloning, inheritance cycles, explicit denies, branch-scoped assignments, delegations, and simulator outputs. |
| **Phase 5: Frontend Authorization, Nav, Branch Switch & `<PermissionGate>` Rollout** | Sync `usePermissions` / `can()` / `canField()` with `GET /iam/me/effective-access`; remove hardcoded `requiredRoles` blocks; resolve landing route dynamically from role `landingRoute`; align `route-policies.ts` 1:1 with backend controllers; wire Header branch selector (`X-Branch-Id`) & tenant switcher; wrap write/export/sign/approve UI actions in `<PermissionGate>` + `<FieldGuard>` + Break-Glass emergency workflow. | Automated sidebar & route authorization tests across built-in + custom test roles (`Senior Doctor`, `Head Nurse`, `Clinic Manager`, `Accountant`), verifying zero unauthorized nav links or direct URL leaks. |
| **Phase 6: Security, Multi-Role & Cross-Tenant E2E Tests** | Automated integration + E2E test suite covering all 12 core clinical/multi-role/negative scenarios (including expired delegation denial, cross-branch block, cross-tenant API rejection, and patient/doctor IDOR blocking). | Zero failures in `pnpm --filter @elovira/api test`, E2E security suite, `pnpm --filter @elovira/web test`, lint, and full monorepo build. |
| **Phase 7: Architecture Documentation Sync** | Update `docs/architecture/iam/*` & `docs/architecture/navigation/*` to match verified shipped behavior. | Verified 1:1 traceability between code, DB schema, permissions catalog, and documentation. |
