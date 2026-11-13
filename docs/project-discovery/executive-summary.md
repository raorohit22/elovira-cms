# Executive Summary — Elovira Phase 0 Technical Discovery

Status: COMPLETE (read-only) · Phase: 0 · Date: 2026-11-09 · Evidence base: source inspection only; no tests executed in this phase.

> **Supersession note (2026-11-09, user directive):** the `origin/develop` branch was **removed** and is **out of scope** — it is no longer a donor or preservation target. The target monorepo (packages, infra, CI, the API client + auth store, and the auth/tenancy models) is **authored from scratch**. The only material inputs are the two on-disk codebases: `backend/` and `react-preclinic/`. (The local `origin/develop` ref may still resolve in git cache — **do not rely on it**.) Everything in this summary that references develop is retained **as a historical record of the state at discovery time**; the actionable conclusion is now "the two on-disk codebases are the only sources; all else is authored fresh."

## 1. What exists today

Two material codebases hold the product, and neither is in a safe state:

| Location | Contents | Version control |
|---|---|---|
| `C:\...\Downloads\backend` ("enterprise-core-platform") | NestJS 10 modular monolith: 1,036 TS files, 59 core + 28 clinic + 59 HIS modules, 159 `@Controller`s, 86 SQL migrations, 159 unit specs + 6 e2e specs, Docker + CI | **Not a git repository** |
| `C:\...\Downloads\preclinic theme\react-preclinic` | React 19 / Vite / TanStack Router / Tailwind 4 medical-admin UI: 912 ts/tsx files, 243 route files, shadcn-style component suite, 4 test files | **Not a git repository** |
| `C:\...\Downloads\elovira` (this repo, `raorohit22/elovira-cms`) | Locally: only untracked `CLAUDE.md`, `README.md` (agent docs), `.claude/agents/` (5 agent definitions). `origin/main`: 2 commits, **empty trees**. ~~`origin/develop`: 17 commits, 279 files~~ — **REMOVED 2026-11-09; out of scope** (historical: a prior-generation pnpm monorepo `apps/api`, `apps/web`, `packages/*`, `infrastructure/`, 32 architecture docs). The local ref may still resolve in cache — do not rely on it. | Git repo, local tree effectively empty |

VERIFIED (state at discovery, 2026-11-09): `git rev-parse` fails in both `backend/` and `react-preclinic/`; `git ls-tree origin/main` returns no entries; `git ls-tree -r origin/develop | wc -l` = 279 *(historical only — that branch was subsequently removed and is out of scope)*.

## 2. Top ten findings (by severity)

| # | Finding | Evidence label | Severity |
|---|---|---|---|
| 1 | **No version control on the two primary codebases.** One `git init` from committing live DB dumps (`backend/storage/backups/*.sql`, 168 KB dumps on disk), `.env` files with real passwords, `dist/`, `node_modules/`. | VERIFIED | CRITICAL |
| 2 | **Client-controlled tenant context: 64 source files derive the tenant from the `x-tenant-id` HTTP header**, which flows into `RequestContext` (ALS) and into `DatabaseService.query(..., tenantId)` — the value that PostgreSQL RLS trusts. The JWT's `tenantId` claim (`token.service.ts:39`) is never cross-checked against the header. Any authenticated user can read another tenant's data. | VERIFIED | CRITICAL |
| 3 | **Hardcoded production JWT secret** `production_enterprise_super_secret_jwt_key_32chars_min!` in `.env.docker` and `docker-compose.yml:22`; code-level fallback `'fallback-secret-key-123456'` at `modules/iam/services/token.service.ts:77`. HS256 → anyone with the string can forge tokens. | VERIFIED | CRITICAL |
| 4 | **Real-looking credentials in templates**: `.env.example` ships `DATABASE_URL=app_user:app_user_secure_pass_2026@...`; compose inlines `POSTGRES_PASSWORD: postgres` ×2, S3 `minioadmin/minioadmin`; `CORS_ORIGINS=*` with `credentials: true` in the production-labelled env. | VERIFIED | HIGH |
| 5 | **RLS is real (233 `FORCE ROW LEVEL SECURITY`, 201 `CREATE POLICY` across 86 migrations) but every policy is permissive with an `app.bypass_rls` escape hatch** used by the migration runner and seeder; no role separation between app, migration, and admin roles. | VERIFIED | HIGH |
| 6 | **In-memory dual-store persistence**: IAM user/role store, inventory, pricing, jobs, outbox use `@Optional()` DB with in-memory `Map` fallback. IAM logins read **only from memory** → registered users become un-loginable after restart; multi-pod deployments hold disjoint user sets. | VERIFIED | HIGH |
| 7 | **Triple domain duplication**: 3 GL/billing engines, 3 inventory domains, 2 patient-registration stacks (core `modules/*` vs `apps/clinic` vs `apps/his`, each with its own tables), god-repositories `HisRepository` (7,927 lines) and `ClinicRepository` (1,059 lines). | VERIFIED | HIGH |
| 8 | **Frontend is 100% mock**: 0 occurrences of `useQuery`, `fetch(`, or `axios` across 912 files; all data from inline arrays + `src/data/clinicalData.ts`; login pages are UI shells with no auth state. The declared `@tanstack/react-query` dependency is unused. | VERIFIED | HIGH (feature gap) |
| 9 | **Documentation overstates reality**: "Argon2id passwords" (actual: bcryptjs c12), "BullMQ queue" (actual: `setInterval` poller), "EventBus with Redis Pub/Sub" (actual: in-process only), "RLS on 63 tables" (migration 009 loops 54), drifting test counts (150 → 190 → 247 → 255), "100% PRODUCTION READY & CERTIFIED" — all UNVERIFIED; none of these suites were executed in Phase 0. | VERIFIED as false / DOCUMENTED ONLY | HIGH (trust) |
| 10 | **The divergent-architecture question is resolved (post-supersession)**: at discovery, `origin/develop`'s monorepo duplicated the backend's defense pipeline with a *different* auth design (`jsonwebtoken` library, 15m/7d access/refresh, `UserTenantMembership` model, its own weak fallback secret `'elovira-enterprise-secret-key-change-in-prod'` — a historical observation, **now out of scope**: that branch was removed 2026-11-09). Backend + frontend are the **only** sources; everything else (packages, infra, CI, contracts, client, auth store) is **authored fresh**. The refresh-token + `UserTenantMembership` *model* is re-implemented from scratch, not pulled. | VERIFIED (historical) | ~~HIGH (process)~~ → resolved |

## 3. Corrections to earlier claims (superseded)

- Module counts are **59 core / 28 clinic / 59 HIS** — not "37 / 28 / 57" as `main.ts`/docs claim.
- RLS coverage: migration `009` loops **54** tables; schema-wide policies number **201**. "63 tenant tables" matches no artifact.
- The fail-open `tenantId || 'system'` default (noted in earlier reporting) is **subsumed by finding #2**: the header itself is untrusted, and the jobs module additionally inherits it via `RequestContext.getTenantId() || 'system'` (`job-queue.service.ts:78`).

## 4. What is genuinely strong

- Substantive, non-shell business logic in sampled core modules: double-entry accounting with fiscal-year close (`accounting.service.ts`, 717 lines), WMA inventory valuation (`inventory.service.ts`, 453 lines), job queue with `FOR UPDATE SKIP LOCKED` + DLQ (`job-queue.service.ts`, 501 lines), ABDM/ABHA crypto stack (`his/abdm-india`, 9 services), transactional-ish outbox + cross-module orchestrator, declarative workflow FSM.
- Real infrastructure: primary/replica pool routing with failover, PgBouncer in compose, per-transaction `set_config` tenant binding (PgBouncer-safe), helmet + throttler + default-deny + fail-closed RBAC + global exception filter, SSRF validator wired into webhooks, Redis JTI revocation + login lockout, bcrypt cost 12.
- Frontend engineering quality: virtualized data-table suite with 4 real test files, file-based router codegen, shadcn/ui, Tailwind 4 tokens, zustand layout store with `partialize`.

## 5. Verdict

The product has **real depth but no safety net**: no VCS on the working code, a critical tenant-spoofing flaw, weak secrets, in-memory single-sources-of-truth, and 3× domain duplication. The earlier `origin/develop` monorepo was a separate architecture — **that branch was removed 2026-11-09 and is out of scope**; the target is authored from scratch from the two on-disk codebases only (`backend/` → `apps/api`, `react-preclinic/` → `apps/web`), with everything else (packages, infra, CI, contracts, client, auth store) written fresh.

All "production-ready / certified" claims are treated as **UNVERIFIED** per Phase 0.5 decision. The consolidation plans in `docs/architecture/consolidation/` define the path: source preservation (P0) → repository consolidation (P1) → IAM/tenancy/persistence/dedup (P2) → API integration (P3) → healthcare capabilities (P4) → hardening (P5).

**Nothing in this phase was executed against a database, and no tests were run. No claim of passing tests exists in this report set.**
