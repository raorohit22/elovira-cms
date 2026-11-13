# Technical Debt Register — Phase 0

Each entry: ID · area · debt · evidence · impact · severity · owner-phase · remediation pointer.
Severity: C = critical, H = high, M = medium, L = low. Phase references the roadmap in `recommended-next-steps.md`.

## A. Version control & hygiene

| ID | Area | Debt | Evidence | Impact | Sev | Phase |
|---|---|---|---|---|---|---|
| TD-01 | VCS | Primary backend + frontend not under git | `git rev-parse` fails in both | Unrecoverable work; secrets/dumps committable | C | P0 |
| TD-02 | VCS | `elovira` main branch = empty trees; no local code (develop branch removed 2026-11-09) | `git ls-tree origin/main` = 0 files | Confusing source of truth | M | P1 |
| TD-03 | Secrets | Hardcoded prod JWT secret in `.env.docker` + compose + code fallback | `.env.docker:14`, `compose.yml:22`, `token.service.ts:77` | Token forgery | C | P0 |
| TD-04 | Secrets | Real-looking DB password in `.env.example` (`app_user_secure_pass_2026`) | `.env.example` | Credential leakage if published | H | P0 |
| TD-05 | Secrets | `minioadmin/minioadmin` S3 creds; `POSTGRES_PASSWORD: postgres` in compose | env + compose | Weak credentials | H | P0 |
| TD-06 | Hygiene | `scripts/write-file.js` base64-arbitrary-write helper | `backend/scripts/write-file.js` | Backdoor-shaped tooling | H | P0 |
| TD-07 | Hygiene | Live DB dumps in `backend/storage/backups/**/*.sql` | disk inspection | Sensitive data committable | H | P0 |
| TD-08 | Hygiene | `dist/`, `node_modules/`, `.tanstack/tmp` on disk; `.gitignore` gaps (no `.tanstack`, no `scratch`, no `storage`) | both folders | Bloat + leakage | M | P0 |
| TD-09 | Image | `.dockerignore` re-includes `.env.example`/`.env.docker` → secrets baked into image | `.dockerignore` | Secret exposure | H | P1 |

## B. Security architecture

| ID | Area | Debt | Evidence | Impact | Sev | Phase |
|---|---|---|---|---|---|---|
| TD-10 | Tenancy | Client-controlled `x-tenant-id` → RLS tenant (64 files); JWT tenant claim never cross-checked | `backend-audit.md` §4; `request-context.middleware.ts:29`; `database.service.ts:195-238`; `token.service.ts:39` | Cross-tenant data access | C | P0 |
| TD-11 | Tenancy | `tenantId \|\| 'system'` fail-open default in jobs + core controllers | `job-queue.service.ts:78`, `inventory.controller.ts:22` | Silent isolation degradation | H | P1 |
| TD-12 | RLS | Permissive policies with `app.bypass_rls` in all 201 policies; no app/migration/admin role separation | `009_row_level_security.sql`; runner/seeder usage | Isolation defeated by any path that sets the flag | H | P2 |
| TD-13 | Auth | IAM user/role store in-memory, fire-and-forget PG writes; restarts lose logins; multi-pod disjoint | `iam.service.ts:71-72,140-174` | Availability + integrity | H | P2 |
| TD-14 | CORS | `CORS_ORIGINS=*` with `credentials:true` in prod-labeled env | `compose.yml:23`, `.env.docker:16` | Undefined/insecure client behavior | H | P0 |
| TD-15 | Auth | No refresh-token flow; single 24h HS256 token; no token rotation | `token.service.ts` | Session UX + risk window | M | P2 |
| TD-16 | RBAC | 0 of 42 HIS controllers use `@RequirePermissions` → fail-closed 403 for non-superadmin (functional dead-end masking TD-10) | grep count | HIS unusable by staff roles | H | P2 |
| TD-17 | API | One controller with no route prefix; mixed `his/*` vs `api/v1/his/*` vs bare conventions (148 prefixes, 3 schemes) | `backend-audit.md` §6 | Inconsistent contract | M | P1 |
| TD-18 | Uploads | No MIME/size validation beyond app-level filename sanitize | files module | Abuse surface | M | P4 |

## C. Data & persistence

| ID | Area | Debt | Evidence | Impact | Sev | Phase |
|---|---|---|---|---|---|---|
| TD-19 | Persistence | In-memory `Map` fallbacks in inventory, pricing, outbox, jobs, settings, IAM (`@Optional()` DB) | `persistence-gap-analysis.md` (honest) + code | Silent divergence; data loss on restart | H | P2 |
| TD-20 | Schema | Triplicated domains: 3 GL/billing engines, 3 inventory stacks, 2 patient/EHR stacks | `backend-audit.md` §7; migrations 036/055 | 3× maintenance; conflicting writes | H | P2 |
| TD-21 | Schema | God-repositories: `HisRepository` 7,927 lines; `ClinicRepository` 1,059; `HisMemoryStore` 2,097 | file sizes | Unmaintainable, untestable units | M | P2 |
| TD-22 | Schema | Compose applies schema via initdb mount, not the migration runner (divergent path) | `compose.yml` postgres volume | Two schema-creation stories | M | P1 |
| TD-23 | HA | "replica" service is a second standalone instance, not streaming replication | `compose.yml` | Misleading HA; no failover | M | P5 |
| TD-24 | DB roles | Single `postgres`/`app_user` usage; migration runner + app share bypass capability | `009` policy, runner/seeder | No least privilege | H | P2 |
| TD-25 | Backup | No offsite, retention, PITR, or restore drill; `db-restore.ps1` existed only on the **removed** develop branch (the backend has only `db-backup` on disk) — the restore script must be **authored fresh** | scripts | Recovery unproven | M | P5 |

## D. Frontend

| ID | Area | Debt | Evidence | Impact | Sev | Phase |
|---|---|---|---|---|---|---|
| TD-26 | Data layer | 0 API integration; all 243 routes mock-driven | grep: 0 `useQuery`/`fetch`/`axios` | No real functionality | H | P3 |
| TD-27 | Auth UI | Login/register shells, no session state, no route guards | `features/auth/*` | No authentication UX | H | P3 |
| TD-28 | Deps | `@tanstack/react-query` declared but unused; `dayjs`+`date-fns` duplicated | package.json + grep | Dead weight | L | P3 |
| TD-29 | Quality | 4 test files, all component-level; 0 route/page tests | `find src -path *__tests__*` | Regressions unguarded | M | P3 |
| TD-30 | Structure | Role portal pages co-locate logic+presentation (400–600-line components) | largest-file list | Hard to maintain | L | P3/P4 |

## E. Architecture / process

| ID | Area | Debt | Evidence | Impact | Sev | Phase |
|---|---|---|---|---|---|---|
| TD-31 | ~~Fork-in-road~~ — **RESOLVED (branch removed)** | ~~Two divergent backends (standalone vs develop monorepo)~~ — the develop monorepo was removed 2026-11-09; the two on-disk codebases are now the **only** sources, so no fork remains to resolve | `workspace-inventory.md` §4 | — | ~~H~~ → **Closed** | P1 |
| TD-32 | Contracts | No shared API contract package used by the primary frontend (`@elovira/contracts` existed only on the now-removed develop branch — out of scope); `packages/contracts` (Zod + OpenAPI) must be **authored from scratch** | `packages/contracts` | UI/API drift | H | P3 |
| TD-33 | TS | Non-strict tsconfig (all strict flags off) | `tsconfig.json:15-16` | Late-bound null errors | M | P2 |
| TD-34 | Outbox | `processPendingEvents` unscheduled (manual endpoint); enqueue not atomic with domain txn; failures swallowed | `outbox.service.ts` | Lost/uncertain events | M | P2 |
| TD-35 | Events | In-process event bus only; no durable pub/sub; cross-pod events lost | `event-bus.service.ts` | Multi-pod correctness | M | P5 |
| TD-36 | Docs | Claims drift (module counts, test counts, Argon2id/BullMQ/Redis-pubsub false; Node 20 vs 22) | `backend-audit.md` §10 | Erosion of trust | M | P1 (doc refresh) |
| TD-37 | CI | No lint/coverage/dependency-audit/security-scan gates; npm-fallback defeats lockfile | `backend/.github/workflows/ci.yml` | Unreliable pipeline | M | P1 |
| TD-38 | Observability | No tracing, metrics export, log shipping, alerting | absence VERIFIED | Blind ops | M | P5 |
| TD-39 | Modules | Outbox `processedMap` in-memory idempotency (loses across restarts despite `outbox_processed_events` table existing) | `outbox.service.ts` | Duplicate processing risk | M | P2 |

## F. Counts by severity (39 items)

Critical: 3 (TD-01, TD-03, TD-10). High: 17. Medium: 15. Low: 4.
The three criticals are all **P0** and are independent: VCS-on-primary-code, secret rotation, and tenant isolation. Each is a separate track that can proceed in parallel.
