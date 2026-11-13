# Repository Consolidation Plan (Phase P1)

Companion to `source-of-truth-decision.md`. Strategy: **author the target monorepo layout fresh on a feature branch, then stage the two on-disk codebases into it — not a git history merge and not a pull from any removed branch.** `origin/develop` was **removed 2026-11-09 and is skipped** (a stale local ref may still resolve in git cache — do not rely on it). The only material inputs are the two on-disk dirs; everything target-shaped (root workspace files, `packages/*`, `infrastructure/`, `.github/`, `tests/`) is **authored from scratch**, informed (not pulled) by what the historical develop branch documented. New content lands on `feat/consolidate-primary-sources`. No destructive git operation is part of this plan.

## 1. Migration matrix

Legend — each row: existing location → target location → files involved → dependencies → risks → compatibility → tests required → rollback → acceptance.

### M1. Primary backend → `apps/api`

- **Existing**: `Downloads\backend\src/**`, `test/**`, `scripts/{run-migrations,run-seed,verify-cms,export-openapi}.ts`, `package.json` deps, `nest-cli.json`, `tsconfig*.json` (1,036 src files + 6 e2e specs).
- **Target**: `apps/api/` in the canonical repo; `backend` package becomes workspace member `@elovira/api` (rename is cosmetic — see R1).
- **Dependencies**: pnpm workspace root (**authored fresh**; the removed develop branch had one — its layout informs the fresh one), `packages/contracts` + `packages/shared-types` (**authored fresh**, designed from the backend's DTOs and clinical domains) for DTO reuse, `infrastructure/database` (see M3 — keep `src/infrastructure` in api for now; the backend's **86-migration set is authoritative**, RECOMMENDATION, owner sign-off).
- **Risks**: R1 package rename churn; R2 **no competing kernel** — with develop removed there is no jsonwebtoken-based `apps/api` to collide with; the primary backend's hand-rolled JWT is the only live kernel, and the refresh-token + `UserTenantMembership` *model* is **re-authored on top of it** (fresh code, avoids two JWT stacks — see `authentication-remediation-plan.md`).
- **Compatibility**: no public API change yet (route conventions are P1.3 work, not blocking).
- **Tests required**: full existing 159 unit + 6 e2e pass under the new workspace layout (paths alias `@common/@modules/@apps/@config` re-mapped in jest config); live-DB e2e green against provisioned Postgres.
- **Rollback**: pure add on a feature branch — delete the branch; the frozen standalone dirs are untouched.
- **Acceptance**: `pnpm -r build` + `pnpm -r test` green at workspace root with the backend code under `apps/api/`; zero files moved from the standalone dirs.

### M2. Primary frontend → `apps/web`

- **Existing**: `react-preclinic\src/**`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `components.json`, `package.json` deps (912 files).
- **Target**: `apps/web/` (workspace member `@elovira/web`).
- **Dependencies**: a **freshly authored** `lib/api-client.ts`, `useAuthStore` (auth store), and router patterns will be **written new** for `apps/web/src/lib/` + `src/features/auth/` (P3 prep; in P1 only the frontend files are staged, not wired). *Anti-pattern to avoid:* the historical develop `api-client` interceptor set `x-tenant-id` from a client-pickable value — the fresh client must NOT do that (see `tenant-isolation-remediation-plan.md` / MR-22).
- **Risks**: R3 `dist/` + `node_modules/` + `.tanstack/` must NOT be copied; R4 npm→pnpm lockfile regeneration (frontend currently npm); R5 **no name collision** — with develop removed there is no second `apps/web` to retire; only the Preclinic app occupies `apps/web`.
- **Compatibility**: build output unchanged; dev scripts become workspace-filtered (`pnpm --filter @elovira/web dev`).
- **Tests required**: `pnpm --filter @elovira/web test` (4 vitest files) green; `build` produces `dist` (excluded from git).
- **Rollback**: delete branch content; standalone dirs untouched.
- **Acceptance**: workspace root build/typecheck/test green; frontend runs via `pnpm dev` alongside `apps/api`; no mock-data changes yet.

### M3. Infrastructure → `infrastructure/`

- **Existing**: `backend/docker-compose.yml`, `Dockerfile`, `.dockerignore`, `scripts/db-backup.*`, and `backend/src/infrastructure/database/migrations/*.sql` (**86 files — authoritative schema source**).
- **Target**: single `infrastructure/` dir **authored fresh**: `docker/{api,web,nginx}`, `compose.yaml` (unified), `compose.test.yaml`, `migrations/` (**the 86-file set from backend is copied in as the sole applied schema source**; the 2-file set that existed on the removed develop branch is gone and no longer archived — there is nothing to archive), `scripts/` (backup+**restore**+migrate+seed — the restore script is **authored fresh**; only `db-backup` exists on disk today).
- **Risks**: R6 compose secrets must be moved to a git-ignored `.env` + a placeholder-only `.env.example` (see `secret-rotation-plan.md`) before this migration; R7 the initdb-mount path (database-audit D5) is replaced by the migration-runner path in compose.
- **Tests required**: `docker compose -f compose.test.yaml up` boots Postgres+Redis; migration runner applies 86 migrations cleanly to a fresh DB; health endpoints 200.
- **Rollback**: infra is additive on the branch; compose files can be reverted per-commit.
- **Acceptance**: one compose file brings up the full stack; no inline secrets; migrations idempotent from scratch.

### M4. Packages (authored fresh)

- **Existing**: *nothing to pull* — the historical develop branch's `packages/{ui,shared-types,contracts}` (146 files) was **removed**; a stale local ref may still resolve in cache but is **not to be relied on**.
- **Target**: `packages/{contracts,shared-types,ui,config,tooling}` **authored from scratch** in the canonical repo. `packages/contracts` (Zod + OpenAPI) and `packages/shared-types` are *designed from* the backend's DTOs and clinical domains; `packages/ui` is *re-authored around* the frontend's existing `components/ui/data-table` suite (its 4 test files travel with it); `packages/config` (eslint/prettier/tsconfig bases) and `packages/tooling` (OpenAPI client generator, codegen, CI helpers) are new scaffolding.
- **Risks**: R8 **no React-version risk from a donor** — `packages/ui` will be written to the frontend's React 19.2 directly, so pick versions to match it; R9 `packages/ui`'s data-table must not duplicate the frontend's existing `components/ui/data-table` (4 tests) — keep the frontend's copy as the source and re-export it into `packages/ui` in P3 (decision RECOMMENDATION).
- **Tests required**: `pnpm -r typecheck` green; the data-table tests (travelled from the frontend) green under `packages/ui`.
- **Rollback / acceptance**: as M1.

### M5. Docs & workflows

- **Existing**: backend `docs/**` (14+ files incl. openapi.json, security-findings, persistence-gap-analysis), frontend `docs/**` (8+ design docs), backend `.github/workflows/ci.yml` (1, inactive), `.claude/agents/` (5, local-only). *(The removed develop branch's 32 ADRs and 4 workflows are **not** inputs — they are gone; a stale local ref may resolve in cache but is not relied on.)*
- **Target**: `docs/` in canonical repo: `docs/architecture/consolidation/` (this set) + `docs/project-discovery/` (Phase 0 reports); backend docs move to `docs/backend-legacy/` (clearly labelled legacy, claims UNVERIFIED — per decision §2 "do not copy contradictory production-readiness claims"); frontend docs to `docs/frontend-theme/`. Workflows: **author 4 workflows fresh** at root `.github/workflows/` — `ci.yml` (lint + typecheck + unit + live-DB e2e + coverage gate), `docker-build.yml`, `pull-request.yml` (branch-protection checks), `security-scan.yml` (secret-scan + dependency audit) — re-using the *gates* the historical develop set intended, written new, and folding in the backend's single inactive `ci.yml` so no gate is lost. `.claude/agents/` committed under `.claude/` (useful; decision §3 open question).
- **Risks**: R10 doc-claim drift (TD-36) — legacy docs are fenced as unverified; any "production-ready" language is not carried into new docs.
- **Tests required**: n/a (docs) — acceptance is structural: no two files claiming the same fact with different numbers.
- **Rollback / acceptance**: trivially revertible; acceptance = doc tree matches this plan.

## 2. Ordering & dependencies

P0 first (git-migration-plan.md): `.gitignore`/exclude pre-definition, secret sweep of the *staged* tree. Then M3 (infra+contracts must exist for builds) → M1 → M2 → M4 → M5. Each M is a separate mergeable PR; each is independently revertible.

## 3. Global invariants (all migrations)

- `origin/main` and both standalone dirs remain untouched (read-only sources). The removed develop branch is **not** restored and **not** reused; if its local ref still resolves in cache, it is to be treated as unavailable.
- No committed secret, dump, `node_modules`, `dist`, or lockfile-regeneration surprise (CI checks: `gitleaks`-style secret scan + ignore-lint in `security-scan.yml`).
- Every migration PR includes: the migration's "tests required" run result in the PR body (executed, not asserted).

## 4. Open sign-offs carried forward

1. The 86-migration set is the sole applied schema source; infra + its migration runner are authored fresh (M3).
2. The primary backend kernel is the only live kernel; the refresh-token + membership auth model is re-authored on top of it (R2/M1).
3. Keep frontend's data-table suite as canonical, re-export to `packages/ui` in P3 (R9).
4. Commit `.claude/agents/` to the repo or keep user-level.
