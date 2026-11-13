# Infrastructure Audit — Phase 0

Distinguishes **configured** (files present and coherent) vs **documented only** (claims in docs, not verified by execution). No Docker build or `docker compose up` was run in this phase.

## 1. Backend compose stack (`backend/docker-compose.yml`, VERIFIED)

| Service | Image | Ports | Healthcheck | Notes |
|---|---|---|---|---|
| `backend` | `build: ./Dockerfile` | 3000 | ✓ (`/health/liveness`) | inline `JWT_SECRET=production_enterprise_super_secret_jwt_key_32chars_min!`, `CORS_ORIGINS=*` |
| `postgres` | `postgres:17-alpine` | 5433→5432 | ✓ (`pg_isready`) | `POSTGRES_PASSWORD: postgres`; **migrations dir mounted to `/docker-entrypoint-initdb.d`** (initdb-only, not the migration runner) |
| `pgbouncer` | `edoburu/pgbouncer:latest` | 6432 | ✗ | transaction mode; `DB_PASSWORD=postgres` |
| `postgres_replica` | `postgres:17-alpine` | 5434 | ✓ | **standalone second instance — NOT streaming replication**; misleading HA |
| `redis` | `redis:7-alpine` | 6379 | ✓ (ping) | AOF enabled |
| `mailpit` | `axllent/mailpit:latest` | 1025, 8025 | ✗ | SMTP sink |

Gaps (VERIFIED):
- **No `networks:` section** — all services on the default bridge; no prod/dev split.
- **Compose references MinIO implicitly**: `.env.docker` sets `STORAGE_PROVIDER=s3` → `S3_ENDPOINT=http://minio:9000`, but **no `minio` service exists** in the compose file → storage is configured to point at a nonexistent host.
- **pgbouncer & mailpit have no healthchecks.**
- Secrets inline (see security audit SEC-4/7). No secrets manager, no `secrets:` usage.

## 2. Dockerfile (`backend/Dockerfile`, VERIFIED)

Two-stage `node:22-alpine` (builder → runner), prunes devDeps, adds `dumb-init`+`curl`, `USER node` (non-root), `HEALTHCHECK` on `/health/liveness`, entrypoint `dumb-init node dist/main`. Copies `src/infrastructure/database/migrations` into `dist/`.
Concerns:
- `COPY ... pnpm-lock.yaml* package-lock.json*` + `pnpm install || npm install` / `pnpm build || npm run build` fallbacks obscure lockfile integrity (repo has **pnpm-lock.yaml only**, no `package-lock.json`).
- `pnpm-workspace.yaml` present on disk but **not copied** into the image.
- `.dockerignore` re-includes `.env.example`/`.env.docker` (secrets in image, SEC-7).

## 3. develop-branch infrastructure (`origin/develop:infrastructure/`, VERIFIED by `git show`)

*[REMOVED 2026-11-09 — out of scope; this section is a historical record only. A stale local `origin/develop` ref may still resolve in git cache — do not rely on it. Nothing below is a source; the target `infrastructure/` is authored fresh.]*

What the prior-generation branch documented (design intent to **re-author**, not pull):
- `docker/api/Dockerfile`, `docker/api/docker-entrypoint.sh`, `docker/web/Dockerfile`, `docker/nginx/nginx.conf`, `docker/compose.yaml` + `docker/compose.test.yaml`.
- `scripts/db-backup.ps1`, `db-restore.ps1` (restore existed there; the backend has only backup today — the restore script is **authored fresh** under `infrastructure/`), `run-migrations.ts`, `run-seed.ts`.
- Two SQL schema files: `core_platform_schema.sql`, `cms_clinical_schema.sql` *(gone with the branch; the backend's 86-migration set is the sole schema source — see `database-consolidation-plan.md` §1)*.
- An nginx reverse proxy in front of `web` — a real frontend-served setup the target infra should replicate **from scratch** (the standalone backend serves no static UI).

## 4. CI/CD

### 4.1 Backend `.github/workflows/ci.yml` (inactive — folder is not a git repo on GitHub; VERIFIED content)

Single job `test-and-build` (ubuntu-latest): services `postgres:17-alpine` (password `postgres_secure_password`) + `redis:7`. Steps: checkout → Node 22 + pnpm 10 → pnpm store cache → `pnpm install --frozen-lockfile || npm install` → `npx tsc --noEmit` → migration-spec test → `pnpm test` → `pnpm test:e2e` (env `DATABASE_URL`/`REDIS_URL`) → `pnpm build` → `pnpm openapi:export` → `docker/build-push-action@v5` (build only, no push).
Gaps (VERIFIED): **no lint step, no coverage measurement/gate, no dependency audit, `|| npm install` defeats frozen lockfile, no branch-protection config, no security-scan workflow, no deployment/pipeline for the consolidated monorepo.**

### 4.2 ~~develop-branch workflows (`origin/develop:.github/workflows/`, VERIFIED by listing)~~ **[REMOVED 2026-11-09 — historical record only; do not rely on the local ref]**

*Historical:* four files — `ci.yml`, `docker-build.yml`, `pull-request.yml`, `security-scan.yml` — a more complete CI story (gate intent: build + test + coverage, docker build/push, PR checks, secret/dependency scan). **Not a source.** The consolidated repo **authors 4 workflows fresh** carrying those gates (`repository-consolidation-plan.md` M5; `dependency-conflict-report.md`).

## 5. Observability / logging / monitoring

- **Configured**: NestJS `Logger`, per-request `x-request-id`/`x-correlation-id` (ALS), `/health/liveness` + `/health/readiness` (terminus), structured OpenAPI export.
- **Not configured**: no APM, no distributed tracing (OpenTelemetry), no log aggregation (Loki/ELK), no metrics export (Prometheus), no error tracking, no alerting.
- **DOCUMENTED ONLY**: `docs/benchmarks/LOAD_TEST_REPORT.md` (Autocannon), PgBouncer "+130% write throughput" — no artifact verified, no reproducible pipeline.

## 6. Backups / recovery

- **Configured**: `scripts/db-backup.ps1` (pg_dump → `./storage/backups/system/db_backup_<ts>.sql`), `db-backup.sh` (gzipped + sha256sum). *(The now-removed develop branch also had `db-restore.ps1` — historical only; the target restore script is **authored fresh** under `infrastructure/` per `database-consolidation-plan.md` §5.)*
- **Not configured**: no offsite copy, no retention policy, no PITR, no restore drill, no automated schedule.
- **Sensitive**: dumps currently on local disk (`storage/backups/`); must be excluded from git (P0).

## 7. Cloud / K8s

- **No cloud provider config, no Kubernetes, no Terraform/Pulumi, no registry push** (VERIFIED absence). Deployment story is "docker compose" only. This is acceptable for a monolith at this stage; document the path to a hosted Postgres + object store + CI deploy in P5.

## 8. What is configured vs merely documented (summary)

| Concern | Configured (files exist & coherent) | Documented only |
|---|---|---|
| Container build | backend Dockerfile + compose | — |
| DB schema apply | migration runner (initdb mount in compose is a second path) | "100% RLS / production ready" |
| CI | 1 backend workflow (inactive); the 4-workflow CI set on the **removed** develop branch is historical only — the target repo **authors 4 fresh workflows** | test counts |
| Secrets | `.env*` files on disk (weak) | "secrets redacted" |
| Monitoring | health endpoints + correlation IDs | load-test numbers |
| Backup | pg_dump scripts | restore confidence |

**None of this was executed in Phase 0.** RECOMMENDATION: the consolidated repo's CI must run the live-DB e2e suite (Postgres + Redis services) and add lint, coverage gate, dependency audit, and a `security-scan` job before declaring the pipeline trustworthy.
