# Permission Model, Inheritance DAG & Data Scope Specification

## 1. Hybrid Authorization Principles

1. **Default Deny:** Unmapped backend routes and unmapped frontend routes/navigation items fail closed (`403 Forbidden` / hidden).
2. **Explicit Deny Override:** An active `DENY` entry in `iam_user_permission_overrides` (mirrored into `user.deniedPermissions`) unconditionally overrides role, inherited, wildcard, and delegated grants.
3. **Dual Taxonomy Compatibility (`domain.resource.action` <-> `domain:resource:action`):**
   - Canonical structured keys in `iam_permissions` (`apps/api/src/modules/iam/constants/permission-catalog.ts`) use `domain.resource.action` (e.g., `patients.patient.read`, `clinical.encounter.sign`, `billing.invoice.approve`, `iam.simulator.execute`).
   - Bidirectional alias tables (`apps/api/src/common/utils/permission-aliases.ts` & `apps/web/src/lib/permissions.ts`) resolve canonical keys transparently alongside existing `@RequirePermissions('clinic:patients:read')` controller decorators.
   - Segment-boundary wildcard enforcement applies to both delimiters (`*`, `clinic:*`, `clinic:patients:*`, `patients.patient.*`), preventing cross-segment leakage (e.g., `clinic:patients:*` never matches `clinic:patients-archive:read`; `patients.patient.*` never matches `patients.patient_notes.read`).

---

## 2. Controlled Role Inheritance DAG (`iam_role_inheritance`)

- Any custom or organization role can inherit permissions from one or more parent roles using mode `'ALL'` or `'SELECTED'` (explicit `includedPermissions` / `excludedPermissions`).
- Cycle detection (`wouldInheritanceCreateCycle`) rejects direct and transitive graph cycles with `400 Bad Request` before persistence.
- Privilege escalation guardstrips `*`, `tenancy:*`, and `platform.*` during inheritance expansion so inherited clinicians/managers can never gain SuperAdmin capabilities.

---

## 3. Data Scopes, ABAC, ReBAC & Column-Level Field Security

- **10 Supported `DataScope` Levels (`role_permissions.data_scope` & overrides):**
  `PLATFORM`, `TENANT`, `ALL_BRANCHES`, `ASSIGNED_BRANCHES`, `CURRENT_BRANCH`, `ASSIGNED_DEPARTMENTS`, `ASSIGNED_PATIENTS`, `ASSIGNED_APPOINTMENTS`, `CREATED_BY_USER`, `OWN_RECORD`.
- **Context-Scoped User Role Assignments (`iam_user_role_assignments`):**
  Binds `(tenant_id, user_id, role_id)` with optional `branch_id`, `department_id`, `valid_from`, and `valid_until` expiration windows.
- **Temporal Permission Delegations (`iam_permission_delegations`):**
  Non-escalating ceiling validation (`assertCallerCanAssignPermissions` + intersection with delegator effective permissions), mandatory `valid_until`, instant `/iam/delegations/:id/revoke` invalidation.
- **ABAC Contextual Policies (`iam_abac_policies`) & ReBAC Tuples (`iam_resource_relationships`):**
  Evaluates blocked resource statuses (`CLOSED`, `LOCKED`), branch/department matching, UTC hours, and practitioner-to-patient assignments (`PRIMARY_DOCTOR`, `CARE_TEAM_NURSE`).
- **Clinical Break-Glass Protocol (`cln_break_glass_sessions`):**
  Audited, time-limited emergency read override (`5–120` min) scoped strictly to clinical read domains (`patients.*`, `clinical.*`, `clinic:*`) — never bypassing billing, IAM, or mutation endpoints — with compliance approval/flagging workflow.
- **Field-Level Security (`field_permissions`):**
  PostgreSQL-persisted PermLevels `(0–9)` hydrated across restarts in `FieldPermissionService` and configurable per entity in the UI Field Security drawer.
