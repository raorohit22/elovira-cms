# Authentication Remediation Plan (P0 stop-gap → P2 target)

Scope: the primary backend's hand-rolled JWT IAM (`modules/iam`), with a **freshly authored** refresh-token + `UserTenantMembership` model as the target (the historical develop-branch `jsonwebtoken` pattern informs the design but is **removed and NOT a source** — the pattern is re-authored, not pulled; a stale local `origin/develop` ref may still resolve in cache and must not be relied on). This plan is **P0/P2**; it is not a single change but a staged one. No code is modified in this phase.

## 0. Current state (VERIFIED)

- **Tokens**: hand-rolled HS256 compact JWS in `modules/iam/services/token.service.ts` (HMAC-SHA256, `crypto.timingSafeEqual`, jti, 24h exp). Secret = `app.jwt.secret` with hardcoded fallback `'fallback-secret-key-123456'` (line 77).
- **No refresh flow**: single 24h access token; revocation via Redis `blacklist:token:<jti>` (VERIFIED, `iam.service.ts` 403–469); login lockout 5-fail/300s in Redis (VERIFIED).
- **Users/roles in memory**: `iam.service.ts` keeps users/roles in a `Map`; PG writes fire-and-forget (lines 71–72, 140–174). Restart → logins lost; multi-pod → disjoint state (TD-13).
- **Guarding**: `DefaultDenyAuthGuard` (401 unless `@Public`), `RbacGuard` fail-closed (403 when a non-public route has no permission metadata), both global (VERIFIED).
- **Tenant**: derived from the untrusted `x-tenant-id` header, never cross-checked with the token (→ `tenant-isolation-remediation-plan.md`).

## 1. Target state (P2)

| Aspect | Target | Reference |
|---|---|---|
| Token library | Keep hand-rolled **or** adopt `jsonwebtoken` — either is fine; the point is *one* stack, authored fresh | pattern: historical develop `auth.service.ts` (re-authored, not pulled) |
| Access/refresh | 15-min access + 7-day refresh, refresh stored in Redis `auth:refresh:<uid>:<token>` | pattern re-authored fresh (the now-removed develop pattern, VERIFIED historically) |
| Tenant model | `UserTenantMembership` table = source of truth; JWT carries `userId` + **active** `tenantId`; the *available* tenants come from membership, not the client | re-author the `UserTenantMembership`/`availableTenants` model fresh (historical develop pattern) |
| User store | **Postgres authoritative**; no in-memory Map as source of truth (memory only as a read-through cache, never write) | TD-13 |
| Secret | No code fallback; startup **fails closed** if `app.jwt.secret` missing/weak in prod | TD-03 |
| Revocation | Keep JTI blacklist **plus** refresh-token revocation on logout | existing + freshly authored refresh revocation |

## 2. Staged changes

### Stage 1 — P0 stop-gap (fail closed, no header trust)
1. **Remove the code secret fallback.** In `token.service.ts` and any config loader, when `app.jwt.secret` is absent/short **in production**, throw at bootstrap (fail closed). Dev/test keep a known test secret. This is a config change, not a logic change — low risk, high payoff (TD-03).
2. **Tenant validation guard (stop-gap)**: a middleware/guard that, for any request with an `x-tenant-id` header, verifies the value against the authenticated user's memberships (from the token) and 403s on mismatch. The 64 call sites keep working for now but can no longer spoof. Full removal is Stage 3. (Detail: `tenant-isolation-remediation-plan.md` §2.)

### Stage 2 — P2 auth model
3. **Postgres-authoritative users/roles**: move the `iam.service.ts` Map to the existing RLS-protected `iam_*` tables; make reads go to PG with an in-memory read-through cache (bounded, invalidated on write). Restart-safe; multi-pod-safe.
4. **Add refresh tokens + `/iam/refresh`** (authored fresh; the pattern: Redis-stored 7-day refresh + `logout` revocation, as the removed develop branch documented). The freshly authored web `api-client.ts` implements the 401→refresh retry — it only works once this lands.
5. **`UserTenantMembership`** table + `availableTenants` in the login response; active-tenant selection is a **server-checked** switch, not a free header.
6. **HIS RBAC backfill**: the 42 HIS controllers with 0 `@RequirePermissions` (TD-16) get their permission metadata so staff roles can actually reach HIS (today fail-closed 403 masks the tenant hole).

### Stage 3 — P2 header retirement
7. **Remove `x-tenant-id` client-trust end-to-end**: tenant context resolves *only* from the validated token's active membership. The 64 call sites are refactored to read `@CurrentTenant()` (from RequestContext, now token-populated) — the detailed per-site plan is in `tenant-isolation-remediation-plan.md`. The freshly authored web API client's `x-tenant-id` interceptor must send only the server-authorized active tenant (the now-removed develop `api-client.ts` set it from a client-pickable `activeTenant` — a VERIFIED anti-pattern to avoid, not a file to lift).

## 3. Compatibility & data

- **Data migration**: backfill `iam_users`/`iam_roles`/`iam_memberships` from the in-memory seed into Postgres *before* Stage 2 flip; the seed seeder (`database-seeder.service.ts`) already writes them — make it idempotent + checksummed.
- **Token format change** (if refresh added): old 24h tokens remain valid until exp (JTI blacklist still works); no forced re-login required, but new logins get refresh.
- **OpenAPI**: `/iam/refresh`, `/iam/logout`, `availableTenants` added to the contract package so the UI aligns in P3.

## 4. Tests required (executed, per stage)

- **Stage 1**: (a) unit test that bootstrap throws when prod secret missing; (b) regression test: request with a valid token + a *mismatched* `x-tenant-id` → 403; (c) matching header → allowed (backward-compat window).
- **Stage 2**: (a) IAM e2e: register → restart sim (fresh module) → still able to log in (proves PG authority); (b) refresh-token e2e: access expiring → `/iam/refresh` → new access; (c) multi-tenant user sees `availableTenants`; switch-tenant is server-authorized.
- **Stage 3**: (a) all 64 call sites green after refactor; (b) a "hostile header" e2e asserting the header is ignored (tenant resolves from token); (c) cross-tenant isolation e2e (user A cannot read tenant B's rows even with B's header).

## 5. Rollback

Each stage is a separable PR. Stage 1 (secret fail-closed + guard) reverts cleanly. Stages 2–3 revert by keeping the in-memory Map as a fallback flag **temporarily** (flag `IAM_PG_AUTHORITY=on/off`) until the backfill is proven — then the flag and the Map are deleted (P2 close).

## 6. Risks

| Risk | Mitigation |
|---|---|
| Forcing PG authority breaks dev flows that rely on the Map | `IAM_PG_AUTHORITY` flag with in-memory fallback during the window; flip+verify, then delete |
| Refresh-token Redis key explosion | 7-day TTL + per-user cap + `logout` deletes; bounded |
| HIS RBAC backfill (42 controllers) is large | Batch by module; permission strings follow the existing `domain:*` convention; e2e-per-batch |
| Two JWT stacks coexist briefly | With develop **removed**, there is no second live kernel; the primary backend's hand-rolled stack is the only one, and the refresh/membership additions are authored on top of it — no `jsonwebtoken` donor to collide with |

## 7. Sign-offs needed

1. Confirm **one** token stack: keep the primary backend's hand-rolled JWT (already tested + revocation wired) and **re-author** the refresh/membership additions on top of it (the develop `jsonwebtoken` library is gone with the branch — no donor). RECOMMENDATION: keep hand-rolled + layer refresh on it.
2. Confirm the `IAM_PG_AUTHORITY` flip window length (RECOMMENDATION: one release).
3. Confirm HIS RBAC backfill scope (all 42 controllers, or a priority subset first — RECOMMENDATION: clinical + financial modules first).
