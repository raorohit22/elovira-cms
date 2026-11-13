# Tenant-Isolation Remediation Plan (SEC-1 / TD-10) — CRITICAL, P0 stop-gap + P2 full

This is the single most severe finding in Phase 0. It is treated as a **two-phase** effort: a P0 *validation-only* guard (no broad rewrite, per user rule §4A "do not perform a broad automated replacement without understanding every affected module"), and a P2 *membership-only* refactor. Nothing is implemented here.

## 0. The defect (VERIFIED, end-to-end)

**Data-flow of the vulnerability:**

1. `RequestContextMiddleware` (`request-context.middleware.ts:29`) reads the **unauthenticated** `x-tenant-id` header into the ALS context: `const tenantId = (req.headers['x-tenant-id'] as string) || undefined;`
2. 64 source files read the header directly (7 distinct patterns, VERIFIED census):
   - `@Headers('x-tenant-id') tenantId: string = 'tenant_default'` (105 occurrences)
   - `@Headers('x-tenant-id') tenantId: string` (66)
   - `const tenantId = req.headers?.['x-tenant-id'] || 'tenant_default';` (60)
   - `@Headers('x-tenant-id') tenantHeader?: string` (50)
   - … (see `technical-debt-register.md` TD-10; sample `analytics.controller.ts:20` `req.headers?.['x-tenant-id'] || 'tenant_default'`)
3. The tenant value flows into services → `DatabaseService.query(sql, params, tenantId)` (`database.service.ts:195–238`), which binds it as the **PostgreSQL RLS session tenant** (`set_config('app.current_tenant_id', …, true)`).
4. The JWT **does** carry a `tenantId` claim (`token.service.ts:39`), but **no middleware or guard cross-checks the header against it** — VERIFIED: `token-auth.middleware.ts` only sets `req.user` + user context, zero tenant validation.

**Impact**: any authenticated user (even a low-privilege one) can read **another tenant's** RLS-scoped rows by sending that tenant's `x-tenant-id`. This is cross-tenant IDOR at the data layer — the RLS *mechanism* is sound; the *value fed into it* is untrusted.

**Secondary paths (VERIFIED):**
- **Background jobs**: `job-queue.service.ts:78` `const tenantId = RequestContext.getTenantId() || 'system';` — jobs inherit the same untrusted context; an enqueued job with a hostile tenant runs against that tenant's RLS scope.
- **HIS RBAC mask**: 42 HIS controllers use 0 `@RequirePermissions` → `RbacGuard` fail-closed 403s every non-superadmin call on the whole HIS surface today. That *accidentally* limits who can trigger the spoofing (superadmin-only), but it is not a control — a superadmin (or a user granted the right) can cross tenants.

## 1. Threat model & goal

- **Goal (target behavior, user rule §4A)**: tenant identity is derived **only** from authenticated, authorized, server-side context (the validated token's active membership). A client-supplied tenant header is **never trusted** for data scoping.
- **In scope**: every controller/service path that feeds a tenant into `DatabaseService` or `RequestContext`; background-job tenant inheritance; the **freshly authored** web `api-client.ts` interceptor (the now-removed develop `api-client` set `x-tenant-id` from a client-pickable `activeTenant` — VERIFIED historically, an anti-pattern the fresh client must NOT replicate, or it re-introduces the hole in the UI).
- **Out of scope** (P2+): the `UserTenantMembership` membership model itself (that's `authentication-remediation-plan.md` Stage 2/3) — but this plan's stop-gap *depends* on membership data existing or being minimally introduced.

## 2. P0 stop-gap — validation-only guard (no 64-site rewrite)

**Design**: add a single global guard, `TenantConsistencyGuard` (registered globally, after `RbacGuard`), that:

1. Resolves the **expected tenant** from the authenticated user: `req.user.activeTenantId` (or the token's `tenantId` claim if no membership model yet).
2. Resolves the **supplied tenant**: the `x-tenant-id` header, if present.
3. **Rule (fail closed)**:
   - No header supplied → context tenant = user's active tenant (server default). OK.
   - Header supplied AND equals expected tenant → OK.
   - Header supplied AND **differs** from expected → **403 `ForbiddenException('tenant mismatch')`**.
   - No authenticated user (a `@Public` route) AND header supplied → **403** (public routes must not carry a tenant hint into RLS).
4. After the guard passes, it **overwrites** the ALS tenant with the expected (server-derived) value, so downstream services never see the raw header even though it was accepted-for-equality.

**Why this is the P0 stop-gap**: it neutralizes the cross-tenant read **without** touching the 64 call sites — they keep reading the header, but any *mismatched* value is rejected and any *matching* value is replaced with the server-derived one, so no spoof is possible. This satisfies "do not broadly replace yet."

**Where it lives**: `common/guards/tenant-consistency.guard.ts` (new), registered in `app.module.ts` providers `APP_GUARD` after `RbacGuard`. The `RequestContextMiddleware` keeps populating ALS from the header, but the guard *repins* it to the trusted value before handlers run.

**Dependencies**: a trusted "expected tenant" must exist. If the current token has no active-tenant claim, the P0 guard defaults expected = the user's home tenant from `iam` (introduce a minimal `users.active_tenant_id` column if needed — a small, additive schema change, NOT a broad rewrite; coordinate with `database-consolidation-plan.md`).

## 3. P2 full remediation — membership-only

Executed as `authentication-remediation-plan.md` Stage 3:
1. **Tenant model**: `UserTenantMembership` (user → tenant, role, active flag) is the source of truth — a model **authored fresh** (the design intent the historical develop branch documented, VERIFIED, re-implemented from scratch, not pulled).
2. **Remove client-trust end-to-end**: refactor the 64 call sites to `@CurrentTenant()` (now populated from the validated token, not the header). The `x-tenant-id` header is **ignored** (or accepted-but-overwritten) after a deprecation notice.
3. **Background jobs**: `job-queue.service.ts` enqueues with the **validated** tenant captured at enqueue time by an *authenticated* actor; the job runner re-validates against membership before executing (no `|| 'system'` fallback for data-scoped work; system/maintenance jobs are an explicit, separate, non-tenant role).
4. **`@Public` routes**: must not write tenant-scoped data; audit the `@Public` surface (health, iam login/register, teams invitation-accept) to confirm none reads/writes RLS-scoped rows using a tenant hint. The teams `POST invitations/accept/:token` (`teams.controller.ts:111`) is public by design — its token must be cryptographically validated server-side and the tenant resolved from the *invitation record*, not a header (VERIFY in P2).
5. **UI**: the freshly authored web `api-client.ts` interceptor must send only the **server-authorized** active tenant (from the login/`getMe` membership list), never a free-picked value (the now-removed develop `api-client` emitted a client-picked value — a VERIFIED anti-pattern to avoid, not a file to lift).
6. **Role separation**: the app connects as `app_user` (RLS-bound, non-superuser, no `bypass_rls`); RLS + FORCE is the last line of defense even if the app logic regresses (see `database-consolidation-plan.md` role design).

## 4. Regression test strategy (required for P0 close and P2 close)

- **P0 (executed before the guard ships)**:
  - `tenant-consistency.guard.spec.ts`: (a) no header → uses server tenant, 200; (b) matching header → 200; (c) **mismatched header → 403**; (d) public route + header → 403.
  - **Cross-tenant e2e**: two tenants A & B; user A authenticates; `GET /api/v1/...` with `x-tenant-id: B` → **403** (P0) then **tenant A data only** (P2, header ignored).
  - **RLS regression** (existing `persistence-rls.spec.ts` extended): assert a *malicious* tenant value in the session cannot bypass FORCE RLS for the `app_user` role (defense in depth: even a bug in the guard is caught by RLS).
- **P2 (executed before membership-only ships)**:
  - **Hostile-header e2e**: user A sends `x-tenant-id: B` → response contains **only** A-scoped data (header ignored, not just rejected).
  - **Background-job e2e**: enqueue a tenant-scoped job as user A → job executes under A; a crafted `system`/`B` tenant on a data job is refused or re-scoped to A.
  - **Membership boundary**: a user with memberships in A and B can *switch* active tenant via the authorized switch endpoint only; cannot access C (non-member) by any path.

## 5. Rollback & sequencing

- P0 guard is a single new file + one `app.module.ts` registration + one optional additive schema column. **Rollback = remove the guard file + the registration** (behavior returns to today's, known-vulnerable state — acceptable only as a temporary revert, never a permanent choice).
- P2 is sequenced *after* `authentication-remediation-plan.md` Stages 1–2 (membership model + PG-authoritative IAM exist). Do not retire the header before membership-only is live.
- **Never** remove RLS policies or the `bypass_rls`-free app role to "fix" this — RLS is the safety net, not the bug.

## 6. Acceptance criteria (measurable)

1. A unit + e2e suite proving mismatched/hostile `x-tenant-id` yields no cross-tenant data (P0: 403; P2: ignored + correctly-scoped).
2. The 64 call sites all read `@CurrentTenant()` (P2) — verified by a grep that returns **0** raw `x-tenant-id` header reads outside the ignored/overwritten middleware.
3. Background jobs carry no untrusted tenant; `|| 'system'` removed from data-scoped paths.
4. The freshly authored web `api-client.ts` does not emit a client-picked tenant.
5. `app_user` is non-superuser and RLS FORCE on all tenant tables is the enforced boundary (defense in depth confirmed by the RLS regression).

## 7. Sign-offs needed

1. Approve the **P0 stop-gap guard now** (it is the cheapest way to stop active cross-tenant exposure while P2 lands). RECOMMENDATION: approve.
2. Confirm the minimal trusted-tenant source for P0: add `users.active_tenant_id` (RECOMMENDATION) vs. require the full membership table first (blocks P0).
3. Confirm the deprecation window for the `x-tenant-id` header (RECOMMENDATION: accept-but-ignore for one release, then remove).
