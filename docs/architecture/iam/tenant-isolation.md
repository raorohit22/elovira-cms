# Tenant Isolation, Branch Boundaries & Patient Ownership Controls

## 1. Authoritative Multi-Tenant & Branch Enforcement

- **`TenantConsistencyGuard` (`apps/api/src/common/guards/tenant-consistency.guard.ts`):**
  - Blocks `x-tenant-id` and `x-branch-id` headers on `@Public()` routes (`403 Forbidden`).
  - Pins tenant context exclusively from validated JWT/API key claims (`resolveTenant`); rejects mismatched `x-tenant-id` headers (`403 Forbidden`).
  - Validates `x-branch-id` headers against `user.allowedBranches` (derived from `iam_user_role_assignments`), rejecting unauthorized cross-branch access with `403 Forbidden`.
- **Anti-Escalation & Organization Admin vs SuperAdmin Separation (`iam-security.helpers.ts`, `iam.repository.ts`, `tenancy.service.ts`):**
  - Removed metadata `isSuperAdmin` bypasses; platform privilege requires active `role_superadmin` assignment.
  - Non-SuperAdmins cannot view/modify `role_superadmin`, mint roles containing `['*']` or platform permissions (`tenancy:*`, `platform.*`), list cross-tenant `tenants` (`TenancyController`), or switch/query arbitrary tenants.
  - `ApiKeyService` wraps machine key lookup inside an explicit `SET LOCAL app.bypass_rls = 'on'` transaction (`TokenAuthMiddleware`).
  - PostgreSQL RLS (`097_iam_permission_catalog_and_rls_fixes.sql`) applies `FORCE ROW LEVEL SECURITY` with `app.current_tenant_id` across IAM governance, field permission, user permission, and Break-Glass tables.

## 2. Clinic Domain IDOR & Ownership Controls

- **Doctor Portal & Encounter Scopes:** `DoctorPortalRepository` & `DoctorPortalService` verify `cln_practitioners.user_id === user.id` unless caller holds `clinic:practitioners:read`, `clinic:dashboard:read`, or `isSuperAdmin`.
- **Teleconsultation WebSockets (`/ws/telehealth`) & `endSession`:** Enforce RBAC permissions and participant ownership checks (`TeleconsultationSignalingGateway` / `TeleconsultationService`).
- **Workspace DMs & Notes (`WorkspaceController` / `WorkspaceRepository`):** Mask peer email addresses without `users:read`, scope unscoped message fetches to direct caller DMs, and enforce `cln_notes.user_id` ownership.
- **Public Kiosk Queue (`PublicQueueController`):** Validates active `tenants` row via `assertTenantActive` and masks `displayLabel` to initials (`P. L.`).
- **Patient Records (`role_patient` / `own:*`):** Server-side `cln_patients.user_id` ownership checks prevent cross-patient IDOR across appointments, consents, documents, and packages.
