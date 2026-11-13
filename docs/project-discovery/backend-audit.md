# Backend Audit — `Downloads\backend` ("enterprise-core-platform") (Phase 0)

NestJS 10 modular monolith. Scale (VERIFIED via shell counts): 1,036 TS files; 59 `src/modules/*` + 28 `src/apps/clinic/modules/*` + 59 `src/apps/his/modules/*`; 184 `*controller.ts` files (159 with `@Controller`); 159 `*.spec.ts` in src + 6 e2e specs in `test/`; 86 migrations; 277 `*.dto.ts` (~4,134 lines).

> Corrections to prior internal reporting: module counts are **59/28/59**, not "37/28/57" as `main.ts` comments and several docs claim.

## 1. Bootstrap & global pipeline (VERIFIED, `src/main.ts` + `src/app.module.ts`)

helmet → CORS (`app.corsOrigin` default `*`, credentials true) → global `ValidationPipe` (whitelist+transform) → Swagger at `/api/docs` → port from config (default 3000). Middleware: `RequestContextMiddleware` (correlation IDs + ALS tenant), `TokenAuthMiddleware`. Global guards: `ThrottlerGuard`, `DefaultDenyAuthGuard`, `RbacGuard`; `GlobalExceptionFilter`; `TransformResponseInterceptor`. Graceful shutdown hooks enabled. Process-level `unhandledRejection`/`uncaughtException` handlers.

**Note**: `main.ts` doc comments reference "Kubernetes/Docker orchestration" — DOCUMENTED ONLY; no K8s manifests exist anywhere (VERIFIED absence).

## 2. Module depth (two subagent audits, cross-verified)

**No shell modules found in either `src/modules` or the app trees.** Pattern: controller + service (with real invariants) + DTOs; shared repositories per app. Depth is inconsistent:

| Tier | Modules | Character |
|---|---|---|
| Core "wave" modules (substantive) | `accounting` (717-line service, double-entry invariant, fiscal-year close), `inventory` (453-line, WMA valuation, non-negative stock), `hr` (971-line, payroll), `sales` (496-line, credit limits), `quality` (608-line), `banking` (408-line), `workflows` (209-line FSM), `jobs` (501-line queue), `outbox` (199-line + orchestrator), `iam` (27 files, 8 services) | VERIFIED real logic with PG + in-memory fallback |
| Clinic app (thin) | 28 modules, typically 2–4 files, wired to core services (e.g., `16-billing` → `AccountingService`/`NumberingService`/event bus; `08-ehr` aggregates encounters/vitals/rx) | VERIFIED composition |
| HIS app (mid-depth) | 59 modules, 5–10 files each; deepest: `abdm-india` (18 files, 9 services, 505-line ABHA enrollment + crypto + gateway auth), `ward-management` (16 files, ADT + visual bed board), `clinical-forms-builder`, `mpi-deduplication`, `drug-safety`, `clinical-order-bundles` (dedicated repos) | VERIFIED, all via shared `HisRepository` |
| Exceptions | `modules/events` (service-only event bus, in-process Map pub/sub, **no Redis despite docs claiming Redis Pub/Sub**) | VERIFIED |

**God-repositories**: `src/apps/his/shared/his.repository.ts` **7,927 lines**; `src/apps/clinic/shared` `ClinicRepository` 1,059 lines; `src/apps/his/shared/his-memory.store.ts` 2,097 lines (in-memory seed store, PLACEHOLDER-tier data).

## 3. Service communication & background work (VERIFIED)

- **Events**: in-process `Map<string, Set<Handler>>` pub/sub with wildcards (`event-bus.service.ts`, 134 lines). No Redis pub/sub (docs claim is FALSE).
- **Outbox**: `outbox_events` table + `outbox_processed_events` idempotency; `CrossModuleOrchestratorService` chains `sales.order_confirmed` → wms/inventory/wallet/accounting. **Caveats**: enqueue is not atomic with the domain transaction; enqueue failures logged-and-swallowed; `processPendingEvents` has **no scheduler** (manual `POST /api/v1/outbox/process` only). "Transactional outbox" claim = PARTIALLY VERIFIED.
- **Jobs**: `JobQueueService` (501 lines) — 500 ms `setInterval` poller, PG `FOR UPDATE SKIP LOCKED` claim, priority buckets, exponential backoff + jitter, DLQ, in-memory fallback. No BullMQ (docs claim FALSE). **Tenant source = `RequestContext.getTenantId() || 'system'`** → inherits the untrusted-header problem (§4).
- **Workflows**: declarative FSM, role-gated transitions, PG persistence. Real.

## 4. CRITICAL — client-controlled tenant context (VERIFIED, two independent audits)

- 64 source files (non-spec) read the **unauthenticated** `x-tenant-id` HTTP header; 7 distinct derivation patterns including `req.headers?.['x-tenant-id'] || 'tenant_default'` and `@Headers('x-tenant-id') tenantId: string = 'tenant_default'`.
- Flow: `RequestContextMiddleware` stores the raw header into ALS (`request-context.middleware.ts:29`) → controllers pass it to services → `DatabaseService.query(sql, params, tenantId)` sets it as the **PostgreSQL RLS tenant** (`database.service.ts:195–238`).
- The JWT payload *does* carry a `tenantId` claim (`token.service.ts:39`) but **no middleware/guard cross-checks it against the header** (VERIFIED: `token-auth.middleware.ts` only attaches `req.user` + sets user context; zero tenant validation).
- **Impact**: any authenticated user can self-declare another tenant's context and read that tenant's RLS-scoped rows. This is cross-tenant IDOR at the data layer.
- Secondary: HIS controllers use **0** `@RequirePermissions` (42 controllers) → RbacGuard's fail-closed rule denies all non-superadmin callers 403 on the entire HIS surface (functional dead-end that currently *masks* the spoofing hole). One core controller has **no route prefix** at all (found via grep; flag for P1). `@Public()` routes: health, iam login/register, `teams POST invitations/accept/:token` (`teams.controller.ts:111` — invitation-accept is unauthenticated by design; token must be validated server-side — VERIFY in P2).
- Remediation: `docs/architecture/consolidation/tenant-isolation-remediation-plan.md`.

## 5. Auth/IAM mechanics (VERIFIED, `src/modules/iam` — 27 files, 8 services, 4 controllers)

- **Tokens**: hand-rolled compact JWS, HS256 HMAC-SHA256, `crypto.timingSafeEqual`, jti per token, 24 h default exp. **Secret from `app.jwt.secret` with hardcoded fallback `'fallback-secret-key-123456'`** (`token.service.ts:77`).
- **Passwords**: `bcryptjs` cost 12. **Docs claim "Argon2id" — FALSE.**
- **User/role store**: **in-memory `Map`** in `iam.service.ts`; PG writes are fire-and-forget (try/catch logs warning only). Consequences: restarts lose users (login breaks); multi-pod = disjoint user sets. See `database-consolidation-plan.md`.
- **Revocation**: Redis `blacklist:token:<jti>` with remaining TTL; `POST /iam/logout` wired (VERIFIED). **Login lockout**: 5 fails → 300 s, Redis-tracked (VERIFIED). No refresh tokens.
- **Guards**: `DefaultDenyAuthGuard` (401 unless `@Public`), `RbacGuard` (exact + `domain:*` wildcard, SuperAdmin bypass, **fail-closed 403 when a non-public route has no permission metadata**).
- Additional IAM services: api-key, impersonation, field-permission, user-permission, policy-engine.

## 6. Controllers & route conventions (VERIFIED)

159 `@Controller` classes, **148 distinct route prefixes**, three inconsistent naming schemes:
- `api/v1/*` — 38 core prefixes + `api/v1/his/*` (12)
- bare `his/*` (42) and `clinic*` (28+5) — **the same HIS resource family appears under both `his/*` and `api/v1/his/*`** (e.g., taxes, telehealth)
- IAM: `iam`, `iam/user-permissions`, `iam/impersonation`, `iam/field-permissions`

One controller has no prefix (grep-verified; needs identification in P1). RECOMMENDATION: single `v1/*` convention in consolidation.

## 7. Domain duplication (VERIFIED, two audits agree)

| Domain | Parallel implementations (separate tables) |
|---|---|
| Inventory/stock | `modules/inventory` (`inv_warehouses`, `inv_stock_ledger_entries`, WMA) · `his/inventory-management` (`his_inventory_items`, FEFO) · `his/stock-management` · `his/purchase-management` · `modules/wms` · `clinic/14-pharmacy` · `his/pharmacy-management` |
| GL/Billing | `modules/accounting` (`acc_*`) · `clinic/16-billing` (via core AccountingService) · `his/billing-and-invoicing` · `his/ledger` · `055_his_general_ledger.sql` (second GL) · `his/accounts-receivable`/`payable` · `his/expense-management` |
| Patients/EHR | `clinic/02/03/08` · `his/patient-registration-and-directory` · `his/electronic-health-records` · `his/mpi-deduplication` |
| Also duplicated across core/clinic/HIS | queue, pharmacy, appointments, lab, notifications, geofencing (migration `079` re-creates core geofencing tables), white-labelling, multilingual, HR vs `his/hrms`, RBAC vs `his/role-based-access`, CRM vs `his/crm-healthcare` |

Some HIS modules **delegate** to core (geofencing → `GeofencingService`; clinic billing → core Accounting/Numbering) — composition, not duplication. But inventory, billing, EHR, patient-registration are **parallel re-implementations**. Ownership decisions: `domain-deduplication-plan.md`.

## 8. Testing (VERIFIED structure; NOT executed in Phase 0)

- 159 src specs: sampled 8 across both audits — real assertions (12–22 `expect`s each; e.g., token tamper/constant-time tests, outbox idempotency with mocked cross-module providers, workflow role-gating, telehealth lifecycle against real `HisRepository` + mocked DB).
- 6 e2e specs, 4,429 lines: `app.e2e-spec.ts` (1,086 lines / 220 expects, supertest against booted `AppModule`, **no live DB needed** — exercises in-memory fallback), `regression-persistence-isolation-concurrency.e2e-spec.ts` (28 expects; boots two instances, creates `test_rls_tenant_user` role, asserts RLS cross-tenant isolation + SKIP-LOCKED concurrency — **requires live PostgreSQL**), `persistence-rls.spec.ts` (same requirement, hardcoded `localhost:5432/enterprise_core` default credentials).
- **Consequences**: CI e2e stage needs Postgres (backend's `ci.yml` provides one; the develop branch's `compose.test.yaml` is **historical only** — that branch was removed 2026-11-09 and is out of scope, so a `compose.test.yaml` equivalent will be **authored fresh** in P1). Any claim "tests pass" in `docs/` or `PROJECT_WORK_COMPLETED_TO_DATE.txt` (counts drift 150 → 190 → 247 → 255) is **DOCUMENTED ONLY / UNVERIFIED** — this phase executed nothing.

## 9. TypeScript strictness (VERIFIED, `backend/tsconfig.json`)

`strictNullChecks: false`, `noImplicitAny: false`, `strictBindCallApply: false`, `forceConsistentCasingInFileNames: false`, `noFallthroughCasesInSwitch: false`, `skipLibCheck: true`; no `strict: true` at all. **Contradicts CLAUDE.md §6.** RECOMMENDATION: turn on `strict` in P2 with a per-module rollout.

## 10. Doc-claim verification matrix (docs vs. code)

| Doc claim | Source | Verdict |
|---|---|---|
| "37 Universal Core Modules" / "54–57 HIS modules" | `main.ts`, docs | **FALSE** — 59 / 59 |
| "Argon2id passwords" | `final-verification-report.md` §1 | **FALSE** — bcryptjs c12 |
| "BullMQ queue integration" | `final-verification-report.md` §15 | **FALSE** — setInterval + PG SKIP LOCKED |
| "EventBus in-memory **and Redis Pub/Sub**" | `final-verification-report.md` §10 | **FALSE** — in-process only |
| "RLS on all 63 tenant tables" | `security-findings.md` SEC-004, `production-readiness-checklist` | **COUNT WRONG** — migration 009 loops 54; schema-wide 201 policies (his/clinic in their own migrations) |
| "Most services in-memory Maps bypassing RLS" | `persistence-gap-analysis.md` (Oct 16) | **HONEST, CONFIRMED** by code pattern |
| "100% PRODUCTION READY & CERTIFIED", 255 tests, 1021 req/s | `PROJECT_WORK_COMPLETED_TO_DATE.txt` | **UNVERIFIED** — no artifacts; Node version claim (20) contradicts Dockerfile (22) |
| SSRF validator | `security-findings.md` SEC-001 | VERIFIED — `common/security/ssrf-validator.ts` (462 lines) used in webhooks |
| Redis JTI revocation + lockout | SEC-002 | VERIFIED |
| Filename sanitization | SEC-005 | VERIFIED (mechanism differs from doc: `path.basename` + charset replace, not `encodeURIComponent`) |
