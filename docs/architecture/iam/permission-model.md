# Permission Model & Wildcard Resolution Specification

## 1. Core Principles

1. **Default Deny:** No explicit matching permission (nor `@Public()` / `@SelfService()` marker) = `403 Forbidden`.
2. **Additive Effective Permissions:** An authenticated user's effective permissions are the union of permissions granted across all roles assigned to them within their active tenant context (`user_tenant_memberships` / `user_roles` -> `role_permissions`).
3. **Explicit Wildcard Boundaries:** Hierarchical colon-delimited matching MUST respect exact `:` segment boundaries:
   - `'*'` grants all permissions.
   - `'clinic:*'` matches `'clinic:patients:read'`, `'clinic:dashboard:read'`, etc. (`perm === 'clinic'` or `perm.startsWith('clinic:')`).
   - `'clinic:patients:*'` matches `'clinic:patients:read'` and `'clinic:patients:write'`, **and MUST NOT match** `'clinic:patients-archive:read'` or `'clinic:patient:read'`.
4. **Canonical Parity:** Both backend (`RbacGuard` and `PolicyEngineService`) and frontend (`src/lib/permissions.ts`) MUST share the exact same evaluation algorithm.
5. **No Client Trust:** Frontend checks are UX presentation only; `RbacGuard` and NestJS service guards independently enforce authorization server-side.

---

## 2. Backend Implementation Defects Identified in Phase 0

1. **`PolicyEngineService` (`apps/api/src/modules/iam/services/policy-engine.service.ts`):**
   - **Defect:** `const parts = required.split(':'); if (parts.length === 2) ...` only checks single-colon 2-part wildcards. For `'clinic:patients:read'`, `parts.length === 3`, so `PolicyEngineService` falsely rejects users holding `'clinic:patients:*'` or `'clinic:*'`.
   - **Fix:** Extract `matchesHierarchicalPermission` and `evaluateHierarchicalPermissions` in `apps/api/src/common/utils/permission-matcher.ts` and invoke it in both `RbacGuard` and `PolicyEngineService`.
2. **Scoped `own:*` Patient Permissions:**
   - Standard `@RequirePermissions('clinic:appointments:read')` rejects callers holding only `'own:appointments:read'`.
   - On patient-accessible clinic read endpoints (`/clinic/appointments`, `/clinic/patients/:id/documents`, `/clinic/packages/enrollments`, `/clinic/packages`), support `@RequireAnyPermission('clinic:...:read', 'own:...:read')` **paired with mandatory backend patient ownership enforcement** when the caller only possesses `'own:*'`.
3. **Stale JWT Permission Claims & Unpersisted Contextual Rules:**
   - Access JWTs embed `permissions` at login time (`15m` TTL), allowing removed roles or altered `role_permissions` to linger until expiry.
   - Fix by resolving live user roles/permissions on authenticated token validation (cached with immediate invalidation on `assignRoleToUser`, `updateRole`, `deleteRole`, `saveRolePermissionsMatrix`, `switchTenant`).
   - Connect `UserPermissionService` to PostgreSQL `user_permissions` table so contextual row-level rules survive process restarts.

---

## 3. Existing System Permission Catalog (Audited Across 85 Controllers)

Total distinct permission strings declared across backend `@RequirePermissions` decorators: **155** (condensed by domain):

- **Platform Administration & Core Modules:** `accounting:{read,write}`, `approvals:{decide,read,request}`, `audit:read`, `backup:{read,write}`, `branding:{read,write}`, `catalog:{read,write}`, `collaboration:{comment,react,read,write}`, `comments:{read,write}`, `connectors:{read,write}`, `data-exchange:{read,write}`, `documents:{amend,cancel,read,submit,write}`, `files:{read,upload}`, `governance:{read,write}`, `hierarchy:{create,delete,manage,read,write}`, `history:{read,write}`, `inventory:{read,write}`, `jobs:{read,write}`, `localization:{read,write}`, `metadata:{manage,read}`, `notifications:{manage,read,send,write}`, `numbering:{write}`, `plugins:{read,write}`, `primitives:{convert,create,manage,read,write}`, `reference-data:{read,write}`, `regional:tax:{read,write}`, `reporting:{read,write}`, `scheduling:{read,write}`, `search:{read,write}`, `security:{read,write}`, `security_ops:read`, `settings:{read,write}`, `tasks:{create,read,write}`, `teams:{create,invite,read,write}`, `tenancy:{create,read}`, `trash:{read,write}`, `users:{read,write}`, `webhooks:{create,read}`, `workflows:{create,read,transition}`.
- **IAM & Self-Service:** `iam:api-keys:{read,write}`, `iam:impersonate`, `iam:manage`, `iam:me:read`, `iam:read`, `iam:roles:{create,read}`, `iam:self:write`, `iam:users:assign-role`.
- **Clinic Domain (`clinic:*`):** `clinic:appointments:{read,write}`, `clinic:branches:{read,write}`, `clinic:consents:{read,write}`, `clinic:dashboard:read`, `clinic:diagnoses:{read,write}`, `clinic:doctor-portal:{read,write}`, `clinic:documents:{read,write}`, `clinic:ehr:read`, `clinic:encounters:{read,write}`, `clinic:finance:{read,write}`, `clinic:followup:write`, `clinic:forms:{read,write}`, `clinic:invoices:{read,write}`, `clinic:lab:{read,verify,write}`, `clinic:notifications:write`, `clinic:packages:{read,write}`, `clinic:patients:{read,write}`, `clinic:pharmacy:{read,write}`, `clinic:portal:{read,write}`, `clinic:practitioners:{read,write}`, `clinic:prescriptions:{read,write}`, `clinic:procedures:read`, `clinic:queue:{read,write}`, `clinic:radiology:{read,write}`, `clinic:reports:read`, `clinic:staff:{read,write}`, `clinic:tariffs:{read,write}`, `clinic:telehealth:{read,write}`, `clinic:terminology:read`, `clinic:vitals:{read,write}`.
- **Patient Ownership Grants:** `own:appointments:read`, `own:documents:read`, `own:packages:read`.
