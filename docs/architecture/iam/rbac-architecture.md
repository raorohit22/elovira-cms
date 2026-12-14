# Elovira Enterprise IAM & RBAC/ABAC/ReBAC Architecture

**System:** Elovira Enterprise Clinic Management System (CMS)  
**Scope:** PostgreSQL Migrations `096`–`097`, `apps/api` (`src/modules/iam/*`, `src/common/guards/*`), and `apps/web` (`src/routes/*`, `src/features/administration/*`, `src/config/*`)

---

## 1. Layered Dynamic Authorization Architecture

```text
Authenticated User Identity (JWT / API Key validated + live DB/Redis revision check)
   │
   ▼
Context-Scoped Role Assignments (`iam_user_role_assignments`: Tenant × Branch × Dept × Validity)
   │
   ├──► Controlled Role Inheritance DAG (`iam_role_inheritance`: ALL / SELECTED, cycle-checked)
   ├──► Direct User Overrides (`iam_user_permission_overrides`: ALLOW / explicit DENY)
   ├──► Time-Bound Delegations (`iam_permission_delegations`: ceiling-validated + revocable)
   │
   ▼
Contextual Policy & Boundary Evaluation (`AuthorizationEngineService`)
   ├──► 1. Tenant & Branch Consistency Guard (`x-tenant-id`, `X-Branch-Id` vs `allowedBranches`)
   ├──► 2. ABAC Attribute Policies (`iam_abac_policies`: resource status, branch, dept, hours)
   ├──► 3. ReBAC Care Relationships & Data Scopes (`iam_resource_relationships`, 10 `DataScope`s)
   └──► 4. Audited Clinical Break-Glass Emergency Window (`cln_break_glass_sessions`)
```

---

## 2. Database Schema & RLS Foundations (`096` & `097`)

- **Migrations Applied:**
  - `096_enterprise_iam_rbac_abac.sql`: Extends `roles` (`code`, `is_template`, `is_active`, `landing_route`, `priority`, `cloned_from_role_id`) and `role_permissions` (`data_scope`); adds `iam_permissions`, `iam_role_inheritance`, `iam_user_role_assignments` (with unique functional index `uq_iam_user_role_scope` and non-destructive backfill), `iam_user_permission_overrides`, `iam_permission_delegations`, `iam_resource_relationships`, `iam_abac_policies`, `cln_break_glass_sessions`, and `iam_authorization_audit_logs`.
  - `097_iam_permission_catalog_and_rls_fixes.sql`: Deduplicates and adds unique scope indexes on `field_permissions` (`uq_field_permissions_scope`) and `user_permissions` (`uq_user_permissions_scope`), enforces `FORCE ROW LEVEL SECURITY` with `app.current_tenant_id` and `app.bypass_rls`, drops legacy out-of-scope `his_*` tables from `067`, and grants table privileges to `app_user`.
- **Non-Destructive Seeder (`DatabaseSeederService`):**
  Preserves custom roles and admin permission customizations unless `SEED_RECONCILE_STRICT=true`, idempotently syncs `CANONICAL_PERMISSION_CATALOG` into `iam_permissions`, and maintains baseline `iam_user_role_assignments`.

---

## 3. Implemented Backend Services & Endpoints

- `AuthorizationEngineService`: `resolveEffectiveProfile` & `evaluateAccess`
- `DynamicRoleService`: Role listing (`GET /iam/roles/extended`), comparison (`GET /iam/roles/compare`), cloning (`POST /iam/roles/:id/clone`), activation/deactivation (`PATCH /iam/roles/:id/status`), DAG inheritance (`PUT /iam/roles/:id/inheritance`), per-permission scopes (`PUT /iam/roles/:id/scopes`)
- `AccessGovernanceService`: Scoped user assignments (`GET/PUT /iam/users/:userId/assignments`), explicit `ALLOW`/`DENY` overrides (`/iam/overrides`), temporal delegations (`/iam/delegations`, `/iam/delegations/:id/revoke`), ReBAC relationships (`/iam/relationships`), ABAC policies (`/iam/policies`), authorization decision logs (`GET /iam/audit-logs`)
- `BreakGlassService`: Emergency patient chart activation (`POST /iam/break-glass/activate`), audit list (`GET /iam/break-glass`), revocation (`POST /iam/break-glass/:id/revoke`), compliance adjudication (`POST /iam/break-glass/:id/review`)
- Security Hardening: Anti-elevation ceiling checks (`assertCallerCanAssignPermissions`), `PATCH /iam/me` metadata sanitization (`UpdateMyProfileDto`), Redis atomic revision invalidation (`incr`), active tenant verification, `ApiKeyService` RLS bypass lookup, clinic doctor/telehealth/workspace/kiosk IDOR fixes.

---

## 4. Enterprise IAM Console UI (`apps/web`)

- **`/roles-and-permissions`:** Dynamic role listing, system vs custom badges, user counts, parent inheritance chips, Create/Edit/Delete/Clone modals, DAG Inheritance editor modal with cycle validation feedback, and Side-by-Side Role Comparison modal.
- **`/permissions`:** Keyed by `roleId`; structured Domain -> Module -> Permission Actions matrix backed by `/iam/catalog`, sensitivity & search filters, bulk Domain/Module selection, `Inherited: <Parent>` badges, per-permission `DataScope` selectors, `SuperAdmin` read-only protection, and Field-Level Security drawer (`FieldPermissionsDrawer`).
- **`/users`:** Multi-tab `UserAccessWorkbenchModal` for Scoped Role x Branch x Department assignments, Direct Allow/Deny Overrides, Delegations, and Effective Grants inspection.
- **`/iam/simulator`:** Tabbed governance suite with Access Simulator (`AccessSimulatorPanel`), Break-Glass Compliance Review (`BreakGlassReviewPanel`), ABAC/ReBAC Policy Manager (`AbacRebacPoliciesPanel`), and Decision Audit Trail (`IamAuditLogsPanel`).
