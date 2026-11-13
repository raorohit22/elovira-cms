# Backend Migration Plan (`backend/` → `apps/api`)

Detail for `repository-consolidation-plan.md` M1. No application logic is modified in P1; security fixes (P0/P2) land as separately-reviewed changes, not inside the move.

## 1. What moves verbatim into `apps/api/`

| Existing | Target | Notes |
|---|---|---|
| `backend/src/**` (1,036 files: `modules/`, `apps/clinic`, `apps/his`, `common/`, `config/`, `infrastructure/`) | `apps/api/src/**` | Unchanged in P1 |
| `backend/test/**` (6 e2e + load) | `apps/api/test/**` | Live-DB e2e will need the workspace's `compose.test.yaml` (M3) |
| `backend/scripts/{run-migrations,run-seed,verify-cms,export-openapi}.ts` | `apps/api/scripts/**` | `db-backup.*` moves to `infrastructure/scripts/` (M3) |
| `backend/package.json` (deps + jest moduleNameMapper `@common/@modules/@apps/@config`) | `apps/api/package.json`, name `@elovira/api` | jest alias map re-rooted to `apps/api/src`; pnpm lockfile regenerated at root |
| `backend/nest-cli.json`, `tsconfig*.json`, `.eslintrc.js`, `.prettierrc` | `apps/api/` | tsconfig joins `packages/config` base (inherits `strict` rollout per module, not global) |
| `backend/.github/workflows/ci.yml` | **not copied** — its gate *intent* feeds the 4 root workflows authored fresh (M5) | Backend CI has no lint/coverage gates; those are added at the root |
| `backend/PROJECT_WORK_COMPLETED_TO_DATE.txt` | `docs/backend-legacy/` labelled UNVERIFIED | Not treated as evidence (decision §2) |

**Excluded from staging (P0 hygiene):** `.env`, `.env.docker`, `dist/`, `storage/**` (DB dumps), `node_modules/`, `pnpm-lock.yaml` (regenerated at workspace root). `.env.example` is staged **only after** `secret-rotation-plan.md` has stripped its real-looking credentials (TD-04).

## 2. Version baseline & model decisions (develop removed — no live conflict to resolve)

The removed develop branch *documented* higher versions and a refresh-token + `UserTenantMembership` auth model; those are now **targets to author fresh, not a donor to diff against**. Baseline for `apps/api` (RECOMMENDATION, needs sign-off):

| Area | primary `backend/` today | Target baseline (authored fresh, informed by the historical record) |
|---|---|---|
| NestJS | 10.3.8 | 10.4.x at P1 (patch-minor, low risk) |
| Swagger | `@nestjs/swagger` 7.3.1 | 8.x at root; primary's generated `openapi.json` re-exported |
| JWT | hand-rolled HS256, 24h, HMAC via `crypto` | **Hand-rolled token service stays as the single implementation** (already tested, revocation wired); the refresh-token + `UserTenantMembership` model is **re-authored on top of it** in P2 (`authentication-remediation-plan.md`). One stack, not two. |
| `uuid` | 9.0.1 | 11.x at root (check API-compat of `v4` usage — it is compatible; verify in CI) |
| Vitest vs Jest | jest+ts-jest (159 specs) | **Jest for `apps/api`**; vitest for web/packages |
| Schema source | 86-migration set with RLS | **86-migration set is the sole applied schema source** (the 2-file set that existed on develop is gone with the branch — nothing to archive) |
| Auth test | IAM spec set | The primary IAM spec set is retained; no external auth spec to migrate |

## 3. Steps (each a separate PR on `feat/consolidate-primary-sources`)

1. **Stage**: copy `backend/src|test|scripts` + configs into `apps/api/` (excludes above). Author root `pnpm-workspace.yaml` (`apps/*`, `packages/*`) fresh. Regenerate root lockfile.
2. **Aliases**: jest `moduleNameMapper` re-rooted; TS `paths` updated; `nest-cli.json` sourceRoot adjusted.
3. **CI wiring**: the freshly authored root workflow's `@elovira/api` job runs `tsc --noEmit` + `jest` (unit) + `jest --config test/jest-e2e.json` against service containers (Postgres `enterprise_core` + Redis) + `build`.
4. **Kernel completeness check**: audit the primary's 6-stage defense pipeline (`common/guards|middleware`) for any gaps vs. the hardening that the historical develop kernel documented (a dedicated `ThrottlerGuard` file, a `request-context.service.ts`). Missing pieces are **authored fresh** from that description — listed in `dependency-conflict-report.md` for P2 — **not** pulled from any branch.
5. **Smoke**: boot `apps/api` under the freshly authored `compose.test.yaml`; hit `/health/readiness`, `/api/docs`, one `api/v1/inventory` list; confirm RLS session var binding still works.

## 4. Tests required (executed before merge)

- `pnpm --filter @elovira/api test` — all 159 unit specs (no new failures vs. the pre-move baseline run in the standalone dir).
- `pnpm --filter @elovira/api test:e2e` — `app.e2e` (220 expects) green without DB; live-DB e2e green with provisioned Postgres.
- Root `pnpm -r build` + `pnpm -r typecheck` green.

## 5. Rollback

Branch-local content migration: revert the staging PR (git revert); standalone `backend/` is untouched. No history rewrite anywhere.

## 6. Explicit non-goals (P1)

- No dedup of the 7 duplicated domains (P2, `domain-deduplication-plan.md`).
- No removal of in-memory fallbacks (P2).
- No change to the `x-tenant-id` handling in controllers (P0 guard + P2 refactor; see `tenant-isolation-remediation-plan.md`).
- No rename of `his/*`/`clinic/*` route prefixes (P1.3 tracking item, needs contract-first sign-off).
