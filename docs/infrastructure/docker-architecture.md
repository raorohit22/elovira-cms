# Elovira Container Infrastructure & Optimization Architecture

## 1. Executive Summary

Elovira runs as a modular pnpm monorepo (`apps/api`, `apps/web`, `packages/*`) backed by PostgreSQL 17 and Redis 7. This architecture eliminates monorepo Docker build cache thrashing, isolates build contexts per target, hardens container runtime boundaries, tunes database/Redis storage behavior, and provides safe Windows PowerShell operational tooling.

---

## 2. Measured Before vs. After Optimization Matrix

| Metric | Before | After | Observed Change |
|---|---:|---:|---|
| **API Image Size (`elovira-api:latest`)** | `499 MB` (`5.6 MB` TS `src/`, `5.8 MB` `storage/`, `18.8 MB` `npm`/`corepack`) | **`462 MB`** (runtime writable layer `4.1 kB`, virtual `368 MB`) | **`-37 MB` (`-7.4%`)**, zero TS source or backups leaked |
| **Web Image Size (`elovira-web:latest`)** | `97.3 MB` (incl. duplicate `8.47 MB` `chown` layer) | **`85.5 MB`** (runtime virtual `61.1 MB`) | **`-11.8 MB` (`-12.1%`)** |
| **Total Docker Image Store** | `1.845 GB` (`9` images, `1.495 GB` reclaimable) | **`1.179 GB`** (`6` images, `0 B` reclaimable) | **`-666 MB` (`-36.1%`)** |
| **API Build Context** | `~35.86 MB` shared context | **`3.75 MB`** (`apps/api/Dockerfile.dockerignore`) | **`-89.5%`** |
| **Web Build Context** | `~35.86 MB` shared context | **`17.69 MB`** (`apps/web/Dockerfile.dockerignore`, excl. unreferenced `blogs` assets) | **`-50.7%`** |
| **Build Duration (Cold Clean Sequential)** | Failed with BuildKit `EOF` on parallel build | **`102.20s` (API) + `69.11s` (Web)** (`204.17s` total incl. health wait) | Reliable sequential BuildKit builds |
| **Build Duration (Warm Cached Sequential)** | Full `pnpm install` re-runs on workspace edits | **`8.79s`** total (`Web` `3.24s`) | Warm BuildKit layer + `/pnpm/store` cache |
| **Stack Idle RAM Usage** | `215.32 MiB` uncapped (`15.54 GiB` ceiling/svc) | **`156.87 MiB`** (`api` `94.19M`, `pg` `43.24M`, `web` `7.76M`, `mailpit` `7.33M`, `redis` `4.35M`) | **`-27.1%`** active RAM; **`2.5 GiB` hard stack ceiling** |

> Note: Existing reclaimable BuildKit cache (`20.95 GB` of `21.41 GB`) inside `docker_data.vhdx` is intentionally preserved until explicitly compacted via `pnpm docker:cleanup:safe -- -Apply` and the safe offline WSL2 compaction guide.

---

## 3. Monorepo Build & Dockerfile Architecture

### Build Context Isolation
- **[.dockerignore](../../.dockerignore)**: Excludes `node_modules`, `.git`, `.github`, `.agents`, `docs`, `docker`, `infrastructure`, `apps/api/storage`, `apps/api/uploads`, `apps/api/backups`, `.env*`, tests, `*.tsbuildinfo`, and `*.ps1`.
- **[apps/api/Dockerfile.dockerignore](../../apps/api/Dockerfile.dockerignore)**: Uses directory wildcard exclusions + root manifest exceptions (`apps/web/*` + `!apps/web/package.json`, `packages/ui/*` + `!packages/ui/package.json`, etc.) so pnpm lockfile importers remain intact while all frontend and UI package sources stay out of API context (`3.75 MB`).
- **[apps/web/Dockerfile.dockerignore](../../apps/web/Dockerfile.dockerignore)**: Excludes `apps/api/*` (keeping `!apps/api/package.json`) and unreferenced `apps/web/src/assets/img/blogs` (`12.07 MB`) cleanly (`17.69 MB` total context).

### Multi-Stage Dockerfiles (`syntax=docker/dockerfile:1.7`)
- **[apps/api/Dockerfile](../../apps/api/Dockerfile)**:
  1. `base`: Digest-pinned `node:24-alpine` with explicit `PNPM_STORE_DIR=/pnpm/store`.
  2. `deps`: Copies only workspace manifests + `pnpm-lock.yaml`, runs `pnpm install --filter @elovira/api... --filter @elovira/contracts... --frozen-lockfile` using `--mount=type=cache,id=elovira-pnpm-store,target=/pnpm/store`.
  3. `builder`: Compiles `@elovira/shared-types` & `@elovira/contracts`, builds NestJS (`nest build`), deploys isolated `--prod` tree, copies SQL migrations to `dist/infrastructure/database/migrations/`, and strips `src/`, `storage/`, `test/`, `*.d.ts`, `*.js.map`, and `*.md` from deploy.
  4. `runner`: Keeps `dumb-init` and `postgresql17-client` (required at runtime by [backup-runner.helper.ts](../../apps/api/src/modules/backup/backup-runner.helper.ts)), drops `curl`, strips `/usr/local/lib/node_modules/npm`, `corepack`, and `/opt/yarn*`, runs non-root (`USER node`), and healthchecks via built-in Node `fetch`.
- **[apps/web/Dockerfile](../../apps/web/Dockerfile)**:
  1. `deps`: Scoped `--filter @elovira/web... --filter @elovira/contracts...` (`338` resolved workspace packages vs `1,064` full monorepo).
  2. `builder`: Compiles shared packages and runs `@elovira/web build`.
  3. `runner`: Digest-pinned `nginx:1.27-alpine`, `USER nginx` (`uid=101`), single-layer `COPY --chown=nginx:nginx` eliminating duplicate `chown` asset layers.

---

## 4. Modular Docker Compose, Network Isolation & Security Hardening

```text
  Host / Ingress
        │ (8080:80)
        ▼
  ┌───────────┐    edge_net     ┌─────────────┐    data_net (internal: true)    ┌────────────────┐
  │    web    │ ──────────────► │     api     │ ───────────────────────────────►│ postgres (17)  │
  │ nginx:101 │   /api proxy    │  node:1000  │                                │   redis (7)    │
  └───────────┘                 └─────────────┘                                └────────────────┘
```

- **[docker-compose.yml](../../docker-compose.yml)**: Root entrypoint composing `compose.base.yml` + `compose.development.yml` under `name: elovira` so `elovira_elovira_pgdata` and `elovira_elovira_redisdata` are always preserved.
- **[compose.base.yml](../../docker/compose/compose.base.yml)**: Hardened baseline (`no-new-privileges:true`, `cap_drop: [ALL]`, `read_only: true` + `tmpfs` on `api`/`web`/`redis`, `json-file` log rotation `10m` x `3` compressed, CPU/RAM caps, PostgreSQL WAL/autovacuum tuning, Redis `maxmemory 192mb` + `noeviction` + bounded AOF).
- **[compose.development.yml](../../docker/compose/compose.development.yml)**: Adds `mailpit`, loopback-bound dev ports (`127.0.0.1:5433`, `6379`, `3000`, `1025`, `8025`, `8080`), and `develop.watch` rebuild rules.
- **[compose.production.yml](../../docker/compose/compose.production.yml)**: Exposes only `web`, `restart: always`, `ALLOW_DEMO_SEED=false`, `COOKIE_SECURE=true`, required external `SMTP_HOST`, keeping DB and Redis strictly on internal `data_net`.
- **[compose.test.yml](../../docker/compose/compose.test.yml)**: Standalone `elovira-test` project with `tmpfs`-only PostgreSQL (`5434`) & Redis (`6380`) for fast RLS and migration tests.

---

## 5. CI/CD Supply Chain Hardening

[.github/workflows/docker-build.yml](../../.github/workflows/docker-build.yml) validates dev, prod, and test Compose schemas, builds immutable SHA-tagged `runner` images (`elovira-{api,web}:sha-<commit>`), exports SPDX JSON SBOMs, and scans images with `aquasecurity/trivy-action` for `CRITICAL,HIGH` CVEs.
