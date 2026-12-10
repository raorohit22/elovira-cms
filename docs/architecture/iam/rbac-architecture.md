# Elovira RBAC Architecture Audit & Target Design

**Phase:** 0 (Baseline Audit) & Target Architecture  
**System:** Elovira Enterprise Clinic Management System (CMS)  
**Scope:** `apps/api` (NestJS 85 controllers) & `apps/web` (React Router v8, 225 routes)

---

## 1. Executive Summary

While Elovira already possesses foundational defense-in-depth infrastructure (`RequestContextMiddleware`, `TokenAuthMiddleware`, `DefaultDenyAuthGuard`, `RbacGuard`, `TenantConsistencyGuard`), auditing the end-to-end backend and frontend implementation uncovered **critical authorization, multi-tenancy, and UX consistency defects**:

1. **`PolicyEngineService` Wildcard Bug:** `apps/api/src/modules/iam/services/policy-engine.service.ts` only evaluates 2-part wildcards (`parts.length === 2`), causing 3-part clinical permissions (`clinic:patients:read` vs `clinic:patients:*`) to fail inside policy checks despite succeeding in `RbacGuard.matchesPermission`.
2. **Backend HTTP-Verb vs Permission Mismatches:** Across 85 controllers, 0 endpoints lack decorators, **but** mutating (`@Post`/`@Patch`/`@Delete`) handlers in `CmsController`, `SupportController`, `WorkspaceController`, and `NotificationsController` check `:read` permissions (`clinic:dashboard:read`, `iam:me:read`, `notifications:read`) instead of write permissions.
3. **Patient Teleconsultation Privilege Escalation & Missing Ownership Checks:**
   - `TeleconsultationController` (`POST /clinic/teleconsultations/prescriptions`) requires `clinic:telehealth:write` (which `role_patient` holds) instead of `clinic:prescriptions:write`.
   - `ConsentService` (`GET/POST /clinic/patients/:id/consents`) lacks record ownership verification even though `role_patient` holds `clinic:consents:*`.
   - `AppointmentsController`, `PackagesController`, and `BillingController` lack `own:*` scoped patient filtering/validation.
4. **Tenant & Privilege Escalation Leaks in IAM Services:**
   - `UserManagementService` queries `(u.tenant_id = $1 OR u.tenant_id = 'system')` and `(sar.tenant_id = $1 OR sar.tenant_id = 'system')`, leaking `system` users/SARs to non-superadmin tenant admins and allowing non-superadmins to modify `system` roles (`is_system = true`) or assign `['*']` / `role_superadmin`.
   - `orgadmin@elovira.dev` (`role_org_admin`) is currently seeded in `tenant_id = 'system'`, while `backup`, `audit`, `connectors`, and `webhooks` bypass isolation via `OR $1 = 'system'` rather than checking `user.isSuperAdmin === true`.
   - `TenancyController` (`GET /tenants`, `GET /tenants/:id`) allows any `role_member` (`tenancy:read`) to enumerate all platform tenants.
   - `ImpersonationController` reads `req.user?.sub` (undefined on `AuthenticatedUser`, which uses `id`) and falls back to `'usr_superadmin'`, without blocking `role_org_admin` from impersonating SuperAdmins or cross-tenant accounts.
5. **JWT Permission Staleness & Unconnected `UserPermissionService`:** Updating role permissions or assigning roles does not immediately invalidate existing active JWT claims; `UserPermissionService` only reads an in-memory map rather than PostgreSQL `user_permissions`.
6. **Frontend Default-Allow Sidebar & Unfiltered Horizontal Navigation:**
   - `apps/web/src/components/layout/Sidebar.tsx` falls back to visible whenever `getRequiredPermissionsForPath(item.path)` returns `undefined`.
   - 165 of 225 routes are omitted from `PREFIX_PERMISSIONS` (`apps/web/src/config/route-permissions.ts`), failing open on both Sidebar visibility and `ProtectedRoute`.
   - `Sidebar.tsx` switches across 6 hardcoded portal navigation arrays by URL prefix (`isDoctorRoute`, etc.) and renders unconditional `"Admin ->"` links to `/`.
   - `HorizontalNav.tsx` performs zero permission filtering.
7. **Broken & Demo Theme Navigation:** 10 paths in `navigation.ts` have no backing routes (`/voice-call`, `/video-call`, `/outgoing-call`, `/incoming-call`, `/call-history`, `/applications/file-manager`, `/applications/social-feed`, `/applications/search-list`, `/starter`, `/timeline`), alongside pure theme showcase items (`Coming Soon`, `Under Maintenance`, `Error Pages`, `Authentication` cover/illustration/basic variants).

---

## 2. Target Architecture

```text
Authenticated Identity (JWT validated + live permission revision check)
   │
   ▼
Assigned Tenant-Scoped Roles (role_superadmin | role_org_admin | ... | role_member)
   │
   ▼
Authoritative Role Permissions + Row-Level Context (PostgreSQL + Invalidation Cache)
   │
   ├──► Shared Permission Matcher (`*`, `domain:*`, `domain:res:*` with strict `:` boundaries)
   │
   ├──► Backend Guard Pipeline
   │      1. RequestContextMiddleware + TokenAuthMiddleware
   │      2. DefaultDenyAuthGuard (@Public() bypass only)
   │      3. RbacGuard (@RequirePermissions / @RequireAnyPermission / @SelfService)
   │      4. TenantConsistencyGuard (strict tenant boundary; isSuperAdmin only for cross-tenant)
   │      5. Service-Layer Ownership & Anti-Escalation Enforcement
   │
   └──► Frontend Authorization & Shell (apps/web)
          1. Centralized Permission Resolver (`src/lib/permissions.ts`) & `<PermissionGate />`
          2. Single Permission-Filtered Navigation Registry (`NAVIGATION_REGISTRY`) used by BOTH `Sidebar` & `HorizontalNav`
          3. Default-Deny Centralized Route Policy Registry in `ProtectedRoute` (`/login-cover`, `/error-403`, `/error-404`)
          4. Centralized Landing Resolver + Permission-Adaptive Role Dashboards
```

---

## 3. Discrepancy Summary (Current vs Target)

| Area | Current Behavior | Target Behavior |
|---|---|---|
| Permission Matcher | Duplicated between `RbacGuard` (N-part) and `PolicyEngineService` (2-part only) | Single shared colon-boundary matcher across API & mirrored 1:1 in Frontend |
| Unmapped Routes / Nav Items | Fail-open (shown to everyone in Sidebar & permitted in `ProtectedRoute`) | Strict Default-Deny unless explicitly `public` or `authenticated` self-service |
| Sidebar Architecture | 6 URL-prefixed hardcoded arrays + unfiltered `HorizontalNav` | Single unified permission-filtered registry rendered consistently in vertical & horizontal layouts |
| Role Dashboards Auth | `/clinic/dashboard/{nurse,receptionist,pharmacist}` all check `clinic:dashboard:read` | Scoped to domain read permissions (`clinic:vitals:read`, `clinic:appointments:read`, `clinic:pharmacy:read`); `/` adapts by role/permission |
| `role_patient` Records | Held `clinic:appointments:read`, `clinic:documents:read`, `clinic:packages:read`; `ConsentService` unchecked | Seeded with exact `own:*` grants (`own:appointments:read`, `own:documents:read`, `own:packages:read`) + strict server-side ownership checks everywhere |
| Unauthenticated Redirect | `ProtectedRoute` navigates to `/login` (non-existent); `ProfileDropdown` navigates to `/login-basic` | Unified `/login-cover?redirect=...` with post-login landing fallback |
