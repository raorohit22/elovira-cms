# Authorization Flow Specification (Implemented Architecture)

## 1. Backend HTTP Authorization Pipeline (`apps/api/src/app.module.ts`)

1. **`RequestContextMiddleware`:** Initializes `AsyncLocalStorage` (`RequestContext`) with correlation ID, tenant container, and optional branch ID container.
2. **`TokenAuthMiddleware` (`apps/api/src/common/guards/token-auth.middleware.ts`):**
   - Verifies Machine API Keys (`x-api-key` / `ApiKey` / `Bearer ak_live_...` via `ApiKeyService.validateApiKey` with `SET LOCAL app.bypass_rls = 'on'`) or Bearer JWT tokens via `IamService.validateToken(token, requestedBranchId)`.
   - Validates HMAC-SHA256 signature (`TokenService.verifyToken`), expiration, Redis JTI revocation blacklist (`blacklist:token:<jti>`), and tenant permission revision (`iam:perm_rev:<tenantId>`).
   - Enriches identity via `AuthorizationEngineService.resolveEffectiveProfile(userId, tenantId, activeBranchId)`: merges active scoped role assignments (`iam_user_role_assignments`), DAG inheritance (`iam_role_inheritance`), active direct `ALLOW`/`DENY` overrides (`iam_user_permission_overrides`), active delegations (`iam_permission_delegations`), and branch/department boundaries.
3. **`ThrottlerGuard` (`APP_GUARD`):** Multi-tier rate limiting.
4. **`DefaultDenyAuthGuard` (`APP_GUARD`):** Rejects unauthenticated callers with `401 Unauthorized` unless `@Public()` is present.
5. **`RbacGuard` (`apps/api/src/common/guards/rbac.guard.ts`, `APP_GUARD`):**
   - Permits `@Public()`.
   - Permits `@SelfService()` for authenticated own-account endpoints (service layer enforces `userId === user.id`).
   - Permits platform `SuperAdmin` (`isSuperAdmin === true` or `'*'`).
   - Fails closed (`403 Forbidden`) when neither `@RequirePermissions` nor `@RequireAnyPermission` is mapped.
   - Evaluates `hasAllPermissions` / `hasAnyPermission` with explicit `deniedPermissions` short-circuiting, bidirectional canonical (`domain.resource.action`) <-> legacy (`domain:resource:action`) alias expansion, and segment-strict wildcard matching.
6. **`TenantConsistencyGuard` (`apps/api/src/common/guards/tenant-consistency.guard.ts`, `APP_GUARD`):**
   - Rejects `x-tenant-id` or `x-branch-id` headers on `@Public()` routes (`403 Forbidden`).
   - Rejects `x-tenant-id` mismatching the authenticated tenant claim unless cross-tenant platform SuperAdmin rules apply (`403 Forbidden`).
   - Rejects `x-branch-id` when the user is restricted to specific `allowedBranches` and the requested branch is not included (`403 Forbidden`).
   - Pins verified `tenantId` and `branchId` into `RequestContext`.
7. **Deterministic Engine & Policy Simulation (`AuthorizationEngineService.evaluateAccess`):**
   - Evaluates 8 deterministic gates: Unauthenticated -> Explicit User `DENY` -> `role_superadmin` (`PLATFORM`) -> Effective RBAC / Inheritance / Delegation grant -> Priority-sorted ABAC Policies (`iam_abac_policies`) -> Data Scope & ReBAC Care Relationships (`iam_resource_relationships`) -> Clinical Read Break-Glass Emergency Fallback (`cln_break_glass_sessions`).

---

## 2. Frontend Authorization & Session Synchronization (`apps/web`)

```text
Auth Store Login / CheckAuth / SwitchTenant / Branch Select (`src/store/auth.ts`, `src/store/enterprise-context.ts`)
   ├──► Sends `X-Branch-Id` automatically via `api-client.ts` whenever an authorized branch is active
   ├──► Clears stale TanStack Query cache on login / tenant switch / branch switch / logout
   ├──► Resolves landing route from dynamic `user.landingRoute` first, then system role fallback (`resolveDefaultLandingRoute`)
   ├──► Navigation Shell (`Sidebar` & `HorizontalNav`)
   │      └── Calls `filterNavigationSections(NAVIGATION_REGISTRY, user)` purely by permissions & DENY exclusions
   └──► Router (`ProtectedRoute` wrapping authenticated shell)
          ├── Loading -> Spinner
          ├── Unauthenticated -> `/login-cover?redirect=<encodedPath>`
          ├── `resolveRoutePolicy(pathname)` -> Default-Deny (`403 Forbidden` View)
          └── Authorized -> `<Outlet />` with `<PermissionGate>` & `<BreakGlassModal>` controls
```

### Route Authorization Outcomes Table

| State | Outcome |
|---|---|
| Unauthenticated on protected route | Redirect to `/login-cover?redirect=<intendedUrl>` |
| Unauthenticated on public route (`/login-cover`, `/kiosk`, `/queue-display`, etc.) | Render route standalone |
| Authenticated & policy satisfied (and not blocked by explicit `DENY`) | Render route inside layout shell |
| Authenticated & policy denied (`!authorized`) | Render `Error403View` (`403 Forbidden`) with CTA to `resolveDefaultLandingRoute(user)` |
| Unknown route (`*`) | Render `<Error404Page />` |
| Unauthorized `X-Branch-Id` / `x-tenant-id` request | Rejected server-side with `403 Forbidden`; branch switcher only displays `user.allowedBranches` |
