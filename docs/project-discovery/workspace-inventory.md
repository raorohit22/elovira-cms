# Workspace Inventory — Phase 0

Scope: all files/directories under `C:\Users\Administrator\Downloads\elovira`, `...\preclinic theme\react-preclinic`, `...\backend`.

## 1. Location map

### 1.1 `Downloads\elovira` (git repo `raorohit22/elovira-cms`)

On-disk working tree (VERIFIED via `git status --porcelain`):

| Path | Type | Status |
|---|---|---|
| `CLAUDE.md` (15.8 KB) | Engineering-instructions playbook (staff-engineer rules) | Untracked (`??`) |
| `README.md` | Documents 5 Claude Code subagents (token-optimization toolkit), NOT the CMS | Untracked |
| `.claude/agents/*.md` (5 files: repo-scout, context-budget-auditor, implementation-planner, session-handover, test-triage) | Subagent definitions | Untracked |
| `docs/` | **Did not exist at discovery time**; created by this phase (`project-discovery/`, `architecture/consolidation/`) | New, untracked |

Remote `origin/main`: 2 commits (`eb64279` "chore(root): initialize monorepo foundation", `8ca0c7b` "refresh") — **both trees are empty** (VERIFIED `git ls-tree origin/main` → no entries).

~~Remote `origin/develop`: 17 commits, 279 files~~ — **branch REMOVED 2026-11-09; skipped per user directive.** §2 below is retained **as a historical record only**; nothing from it is to be reused. The local `origin/develop` ref may still resolve in git cache — do not rely on it.

Not on disk: `.gitignore` (the develop branch *has* one), no hooks, no CI checkout.

### 1.2 `Downloads\preclinic theme\react-preclinic` (React frontend; not a git repo)

| Path | Contents | Notes |
|---|---|---|
| `package.json` | name `react-preclinic`, v0.0.0; scripts dev/build/lint/test/preview | npm (package-lock.json 220 KB present) |
| `vite.config.ts` | Vite 8 + `@tanstack/router-plugin` + React + `@tailwindcss/vite` | VERIFIED |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` | Project refs; app tsconfig read separately in quality audit | — |
| `src/` | 912 ts/tsx files: `App.tsx` (router host), `main.tsx`, `index.css`, `routes/` (243 tsx), `components/` (ui/, charts/, layout/, data-table suite), `features/` (auth, pharmacist-portal, settings, doctors…), `store/layout.ts`, `data/clinicalData.ts`, `routeTree.gen.ts` (codegen output) | — |
| `.tanstack/` | Router codegen cache | Generated; not in `.gitignore` |
| `dist/` | 127 built files (mtime Nov 7) | Build artifact on disk |
| `node_modules/` | Installed | On disk |
| `docs/` | 8 top-level docs + `data-grid/`, `data-table/`, `design-system/`, `engineering/` subfolders — substantial theme architecture/QA docs | PRE-EXISTING, retain candidates |
| `scratch/cal_content.html` | Loose scratch file | Hygiene issue |
| `components.json` | shadcn/ui config | VERIFIED |
| `index.html` | Vite entry | — |

### 1.3 `Downloads\backend` (NestJS; not a git repo)

| Path | Contents | Notes |
|---|---|---|
| `package.json` | name `enterprise-core-platform`; pnpm-managed (pnpm-lock.yaml 203 KB; pnpm-workspace.yaml present but declares only `allowBuilds`, no members) | NestJS 10.3, pg, ioredis, helmet, @nestjs/throttler, @nestjs/swagger, @nestjs/terminus, class-validator, bcryptjs, autocannon |
| `src/` | 1,036 TS files: `main.ts`, `app.module.ts` (imports all ~150 modules), `common/` (guards, middleware, exceptions, interceptors, pipes, security/ssrf-validator), `config/`, `infrastructure/` (database with 86 migrations, health, redis), `modules/` (59 dirs), `apps/clinic` (28), `apps/his` (59) | VERIFIED counts |
| `test/` | 6 e2e specs (app.e2e 1,086 lines / 220 expects; his-enterprise-lifecycle; clinic-lifecycle; enterprise-business-lifecycle; erpnext-end-to-end; regression-persistence-isolation-concurrency) + `load/` (autocannon benchmarks) | Live-DB suites will hard-fail without PostgreSQL |
| `scripts/` | `run-migrations.ts`, `run-seed.ts`, `verify-cms.ts`, `export-openapi.ts`, `db-backup.ps1/.sh`, **`write-file.js` (base64-decode-to-arbitrary-path helper — backdoor-shaped; flag for removal in P0)** | VERIFIED |
| `docker-compose.yml` | 6 services: backend (Dockerfile), postgres:17-alpine (5433, migrations mounted to `docker-entrypoint-initdb.d`), pgbouncer, postgres "replica" (5434 — **standalone second instance, not streaming replication**), redis:7 AOF, mailpit. No `networks:`, pgbouncer/mailpit lack healthchecks. Secrets inlined (§security). | VERIFIED |
| `Dockerfile` | Two-stage node:22-alpine → node:22-alpine, non-root `USER node`, dumb-init, HEALTHCHECK; `pnpm install \|\| npm install` fallback; does not COPY `pnpm-workspace.yaml` | VERIFIED |
| `.env`, `.env.example`, `.env.docker` | See security audit — contain hardcoded/real-looking secrets | VERIFIED |
| `storage/` | `backups/system` (2 × 168 KB `db_backup_*.sql`, Oct 16), tenant snapshot dirs (~dozens of `snap_*_full_*.sql`), `s3-cache/`, `test-uploads/`, `uploads/` | **Live DB dumps on disk, unversioned** |
| `dist/` | Compiled build output (mtime Oct 28) | Build residue |
| `docs/` | 14+ files: architecture/, healthcare-platform/ (14 files), architecture-summary, baseline-architecture-report, implementation-matrix, module-verification-matrix, persistence-gap-analysis, production-readiness-checklist, security-findings, final-verification-report, openapi.json (163 KB), benchmarks/ | Claims cross-checked in security/testing audits |
| `PROJECT_WORK_COMPLETED_TO_DATE.txt` | 128 KB / 2,275-line work log (generated 2026-10-16); claims 255 tests passing, "PRODUCTION READY"; stale (says Node 20-alpine; Dockerfile uses 22) | DOCUMENTED ONLY |
| `.github/workflows/ci.yml` | Exists in the folder (inactive: folder is not a git repo on GitHub); single job `test-and-build` — see infrastructure audit | VERIFIED (inactive) |
| `.eslintrc.js`, `.prettierrc`, `.dockerignore` | Lint/format config; `.dockerignore` excludes `.env*` **except** `!.env.example` and `!.env.docker` (they are baked into the image) | VERIFIED |

## 2. ~~`origin/develop` monorepo (279 files) — inventory~~ **[REMOVED 2026-11-09 — HISTORICAL RECORD ONLY, NOT A SOURCE]**

> **Supersession (user directive 2026-11-09):** develop was removed and is skipped. Everything below is retained solely so that the Phase 0 state is recorded; **nothing in this section is to be pulled, diffed, or reused.** Target packages/infra/CI are authored from scratch (see `../architecture/consolidation/source-of-truth-decision.md`). The local `origin/develop` git ref may still resolve in cache — do not rely on it.

*Historical:* Root was a pnpm workspace (`packages: [apps/*, packages/*]`, pnpm@9.15.4, Node ≥20, TS 5.5, prettier at root).

| Segment | Files | Contents |
|---|---|---|
| `apps/api/` | 29 | NestJS platform kernel: `platform/defense/*` (11 files mirroring the backend's guard/middleware pipeline), `platform/database`, `platform/redis`, `platform/health`, `platform/logging`, `modules/identity/` (auth controller/service + spec). Uses **`jsonwebtoken` library** (not hand-rolled), access 15m / refresh 7d, `UserTenantMembership` model, DTOs from `@elovira/contracts`. **Has its own weak fallback secret** `'elovira-enterprise-secret-key-change-in-prod'`. |
| `apps/web/` | 27 | A **second, independent React app**: feature-based (admin, appointments, auth with `useAuthStore` + `lib/api-client.ts`, billing, clinical, dashboard, laboratory, opd, patients, pharmacy) — a ~15-page slice vs the 243-route Preclinic theme. |
| `packages/ui/` | 137 | Enterprise data-table + virtual grid component suite |
| `packages/shared-types/` | 5 | Canonical user/tenant/session types |
| `packages/contracts/` | 4 | Zod validation schemas + API DTOs (`@elovira/contracts`) |
| `infrastructure/` | 13 | docker (api/web Dockerfiles, nginx, compose.yaml, compose.test.yaml), 2 SQL schema files (`core_platform_schema.sql`, `cms_clinical_schema.sql`), db-backup/db-restore/run-migrations/run-seed scripts, tsconfig |
| `docs/` | 42 | architecture/ (reference-audit of Frappe/Fleetbase backends: 10 backend audits + cross-reference + decisions + final recommendation; 32 ADR/plan files incl. `phase-6-core-platform-and-parallel-modules-plan.md`), ci-cd/, database/, implementation-plans/ |
| `.github/workflows/` | 4 | `ci.yml`, `docker-build.yml`, `pull-request.yml`, `security-scan.yml` |
| root | rest | `.env.example`, `.env.test.example`, `.gitignore`, `.gitattributes`, `CODEOWNERS`, `CONTRIBUTING.md`, `SECURITY.md`, `README.md`, `docker-compose.yml`, `tsconfig.base.json` |

## 3. Classification of the overall workspace

**Current state (post-supersession, 2026-11-09): two-source workspace, not a monorepo.**

1. `backend/` + `react-preclinic/` = the **only** material sources (primary source of truth per Phase 0.5 decision §1). No VCS. These are the sole inputs to the target monorepo.
2. `elovira` local tree = agent/tooling shell + the `docs/` created by this phase.
3. ~~`origin/develop`~~ = an earlier, parallel monorepo attempt (duplicate platform kernel, second React app, contracts package, reference-audit docs). **REMOVED and SKIPPED 2026-11-09 — not a source.** Target packages/infra/CI are authored fresh.

Package managers in play: pnpm (backend), npm (react-preclinic), no turbo/nx anywhere (RECOMMENDATION: standardize on pnpm workspaces for the consolidated repo; author the root workspace files fresh).

## 4. Cross-location duplicate artifacts (historical — develop column retained for provenance only, not a reuse target)

| Artifact | backend/ (SOURCE) | ~~origin/develop~~ (removed, historical only) |
|---|---|---|
| Defense pipeline (guards, token middleware, default-deny, RBAC, exception filter, transform interceptor, throttler, request-context) | `src/common/*` + `src/infrastructure/` | `apps/api/src/platform/defense/*` |
| Database module + RLS | `infrastructure/database` + 86 migrations | `apps/api/src/platform/database` + 2 schema files |
| Auth/IAM | `modules/iam` (hand-rolled JWT) | `apps/api/src/modules/identity` (jsonwebtoken) |
| Docker + scripts | root-level | `infrastructure/docker` + `infrastructure/scripts` |
| CI | 1 workflow (inactive) | 4 workflows |
| React app | `react-preclinic` (243 routes, mock data) | `apps/web` (27 files, api-client wired) |

**The actionable conclusion now:** the backend's kernel (defense pipeline, 86-migration DB layer, hand-rolled JWT + revocation) is the substrate for `apps/api`; the frontend's 243-route app is the substrate for `apps/web`. Everything else — `packages/*`, `infrastructure/`, `.github/`, the API client, auth store, and the refresh/membership tenant model — is **authored from scratch** to fit those two substrates (see `../architecture/consolidation/dependency-conflict-report.md` and `source-of-truth-decision.md`).
