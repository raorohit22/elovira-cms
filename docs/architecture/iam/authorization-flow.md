# Authorization Flow Specification (Backend & Frontend)

## 1. Backend HTTP Authorization Pipeline (`apps/api/src/app.module.ts`)

1. **`RequestContextMiddleware`:** Initializes `AsyncLocalStorage` correlation ID and tenant context container for the request.
2. **`TokenAuthMiddleware` (`common/guards/token-auth.middleware.ts`):**
   - Extracts Bearer JWT and calls `IamService.validateToken(token)`.
   - Validates HMAC-SHA256 signature (`constantTimeCompare`), expiration, Redis JTI revocation blacklist (`blacklist:token:<jti>`), **and** refreshes effective roles/permissions from the live permission store/cache.
   - Populates `req.user` and `RequestContext.setUser(user)`.
3. **`ThrottlerGuard` (`APP_GUARD`):** Multi-tier rate limiting.
4. **`DefaultDenyAuthGuard` (`APP_GUARD`):** Fails with `401 Unauthorized` if `!user` unless the handler/class carries `@Public()`.
5. **`RbacGuard` (`APP_GUARD`):**
   - Passes `@Public()`.
   - If handler/class carries `@SelfService()` and `user` is authenticated: permits access to user's own identity/session/inbox resource (service layer enforces `userId === user.id`).
   - SuperAdmin bypass (`user.isSuperAdmin || user.permissions.includes('*')`).
   - Fails closed (`403 Forbidden`) if neither `@RequirePermissions` nor `@RequireAnyPermission` metadata is present.
   - Evaluates permissions via unified colon-boundary matcher `matchesPermissionPattern`.
6. **`TenantConsistencyGuard` (`APP_GUARD`):**
   - Rejects `x-tenant-id` headers on `@Public()` routes (`403`).
   - Unless `user.isSuperAdmin === true`, rejects any `x-tenant-id` differing from `user.tenantId` (`403 Forbidden`).
   - Pins resolved `tenantId` in `RequestContext`.
7. **Service-Layer Ownership & Non-Escalation Guards:**
   - Enforces tenant boundary checks without `$1 = 'system'` string bypasses.
   - Enforces patient `cln_patients.user_id === user.id` ownership checks when caller lacks staff clinical privileges.

---

## 2. Frontend Authorization & Session Synchronization (`apps/web`)

```text
Auth Store Login / CheckAuth / SwitchTenant (`src/store/auth.ts`)
   │
   ├──► Clears/invalidates stale TanStack Query cache on role/tenant/user change
   │
   ├──► Computes landing route (`resolveDefaultLandingRoute(user)`)
   │
   ├──► Navigation Shell (`Sidebar` & `HorizontalNav`)
   │      └── Calls `filterNavigationSections(NAVIGATION_REGISTRY, user)`
   │            ├── Default-Deny if no `requiredPermissions` & not explicitly `'authenticated'`
   │            ├── Recursively prunes children -> removes empty groups
   │
   └──► Router (`ProtectedRoute` wrapping authenticated shell)
          ├── Loading -> Spinner (prevents permission flash / premature redirect)
          ├── Unauthenticated -> `/login-cover?redirect=<encodedPath>`
          ├── `resolveRoutePolicy(pathname)` -> Default-Deny (`403 Forbidden` View)
          ├── Authorized -> `<Outlet />` with `<PermissionGate>` on page-level actions
```

### Route Authorization Outcomes Table

| State | Outcome |
|---|---|
| Unauthenticated on protected route | Redirect to `/login-cover?redirect=<intendedUrl>` |
| Unauthenticated on public route (`/login-cover`, `/kiosk`, `/queue-display`, etc.) | Render route standalone |
| Authenticated & policy satisfied | Render route inside layout shell |
| Authenticated & policy denied (`!authorized`) | Render `/error-403` / `AccessDeniedView` (`403 Forbidden`) with CTA to `resolveDefaultLandingRoute(user)` |
| Unknown route (`*`) | Render `<Error404Page />` |
| Session expired (`401` refresh failure) | Clear auth store & query cache, redirect to `/login-cover` |
| Missing `tenantId` context | Fail closed on tenant-scoped actions; prompt re-auth / tenant selection |
