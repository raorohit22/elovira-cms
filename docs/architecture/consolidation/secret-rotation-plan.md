# Secret Rotation & Credential Handling Plan (P0)

Scope: every hardcoded, real-looking, or placeholder credential discovered in Phase 0. **No secret is published or transmitted by this plan; values are referenced by location only.** No rotation is executed here — this is the plan.

## 1. Credential inventory (VERIFIED locations)

| ID | Secret / credential | Location | Type | Exposure | Action |
|---|---|---|---|---|---|
| CR-1 | `JWT_SECRET=production_enterprise_super_secret_jwt_key_32chars_min!` | `backend/.env.docker:14`, `docker-compose.yml:22` | Prod-labeled JWT HMAC key (HS256) | High — composes the running API; forged tokens possible | **Rotate** (new random ≥32-byte); old key invalidates in-flight tokens (24h window) — acceptable at pre-launch |
| CR-2 | `'fallback-secret-key-123456'` code fallback | `backend/src/modules/iam/services/token.service.ts:77` | Dev fallback baked into source | High — if env unset, the API signs/verifies with a public-known key | **Remove**; make bootstrap **fail closed** in prod (see `authentication-remediation-plan.md` Stage 1.1) |
| CR-3 | ~~`'elovira-enterprise-secret-key-change-in-prod'` fallback~~ | ~~`origin/develop:apps/api/.../auth.service.ts`~~ | **HISTORICAL** — the removed develop branch's JWT fallback. Branch is gone and out of scope; nothing to act on there. The newly authored `apps/api` auth stack must not introduce any fallback (CR-2 fail-closed rule applies) | ~~Medium~~ **Closed (no action)** | No rotation needed — the value lived only on the removed branch; verify it was never deployed before branch removal |
| CR-4 | `DATABASE_URL=app_user:app_user_secure_pass_2026@...`, `MIGRATION_DATABASE_URL=postgres:postgres@...` | `backend/.env.example` | Real-looking DB creds in a template | High — a template that ships with a plausible password | **Replace with placeholders** (`<DB_PASSWORD>`, `<MIGRATOR_PASSWORD>`); rotate the actual DB password if it was ever used |
| CR-5 | `POSTGRES_PASSWORD: postgres` (×2), `DB_PASSWORD=postgres` | `docker-compose.yml` (postgres, pgbouncer, replica) | Default PG password | Medium (local dev, but inline in a file that may be committed) | Move to `.env` (git-ignored) + `env_file` reference; set a non-default local password |
| CR-6 | `minioadmin/minioadmin` S3 keys | `.env`, `.env.example`, `.env.docker` | Default object-store creds | Medium | **Note: no MinIO service exists in compose** (compose/env mismatch, infra audit §1); rotate when MinIO is actually stood up; don't ship the defaults |
| CR-7 | `.env` dev values (`JWT_SECRET=development_fallback_...32_chars_long!`, `postgres/postgres` DB) | `backend/.env` | Dev secret + default DB | Low-Medium (dev only) | Dev fallbacks OK, but `.env` must stay out of git (it will — P0 ignore list) and the prod path must not use a `development_*` value (fail-closed check) |
| CR-8 | S3/SMTP/Apollo/`ABDM_*` | `.env*` | Mostly `YOUR_*` placeholders (ABDM client id/secret are placeholders; `ABDM_CM_ID=sbx`) | Low | Keep as placeholders; ensure no real gateway creds are pasted in |

## 2. Rotation procedure (target: fail closed)

1. **JWT (CR-1/2/3)**:
   - Generate a new secret (≥32 random bytes, base64 or hex) per environment: `prod` / `staging` / `dev`.
   - Store in the environment (secret manager or git-ignored `.env`), **not** in `.env.docker`, `docker-compose.yml`, or source.
   - Code: `token.service.ts` (and any config loader) reads `app.jwt.secret`; **if the environment is `production` and the secret is absent or below an entropy threshold → throw at bootstrap** (fail closed). Dev/test may use a known fixture secret.
   - Effect: existing 24h tokens signed with the old key are invalid → all users re-login. Acceptable pre-launch; coordinate a brief maintenance window if any users exist.
2. **Database (CR-4/5)**:
   - Set distinct, non-default passwords for `postgres` superuser, `app_user` (RLS-bound), `migration_user` (see `database-consolidation-plan.md` role split).
   - `.env.example`/`.env.test.example` contain **placeholders only** (a lint/CI check asserts no value matches a secrets pattern — add to `security-scan.yml`).
   - Rotate the real password on the running Postgres (once it exists) with a brief app downtime; re-seed connection strings in `.env` (ignored).
3. **Object store (CR-6)**: when MinIO (or real S3) is introduced, use IAM keys, not defaults; store in the secret store; confirm the compose service + env actually match (currently they don't — MinIO service is missing).

## 3. Safe handling & "never commit" rules (P0)

- **Git ignore list** (pre-defined before any `git init`/staging — see `git-migration-plan.md`): `.env`, `.env.docker`, `.env.test*` (with real values), `backend/storage/**`, `*.pem`, `*.key`, `id_rsa*`. `.env.example` / `.env.test.example` **may** be committed **only after** they are reduced to placeholders (CR-4).
- **Docker**: `.dockerignore` currently *re-includes* `.env.example`/`.env.docker` (infra audit §2). Change it to exclude all `.env*`; the image must not bake any secret. Build with `--env-file` injection at run time, not build time.
- **Dumps** (`backend/storage/backups/**/*.sql`): treat as **confidential data**, not code. Never versioned; rotate/destroy any dump that ever contained a live password. (The dumps may carry `postgres/postgres` connection info embedded in `pg_dump` headers.)
- **Scanning**: add a secret-scan job (gitleaks/trufflehog-style) to `.github/workflows/security-scan.yml` + a pre-push hook; block the push on any hit. This is a *detector*, not a replacement for not committing.

## 4. Rotation record (to be filled as executed — kept out of git history)

| Secret | Old value ref | New value ref | Rotated (date) | Validity impact |
|---|---|---|---|---|
| prod JWT (CR-1) | `.env.docker:14` | (in secret store) | ___ | in-flight 24h tokens invalidated |
| DB app_user / postgres / migration_user (CR-4/5) | `.env.example` | (in secret store / `.env`) | ___ | brief app downtime |
| S3 (CR-6) | defaults | (IAM keys) | ___ | none (service not yet stood up) |

> Values go in the secret manager / local git-ignored file, **never** in this committed document. Only the reference and impact are recorded here.

## 5. Acceptance criteria

1. `git grep` for the literal values CR-1…CR-5 in the **consolidated** tree returns **0** hits (post-rotation, post-ignore).
2. Bootstrap test: starting the API in `production` mode with `app.jwt.secret` unset **fails** (does not fall back).
3. `.env.example`/`.env.test.example` pass a "no-real-secret" lint (placeholders only).
4. `.dockerignore` excludes every `.env*`; a built image `docker run --rm <img> env` shows no injected secrets.
5. `storage/**` and all dumps are git-ignored; a secret-scan CI job runs and is green.

## 6. Sign-offs needed

1. Approve **fail-closed** JWT bootstrap (prod must not run on a fallback secret). RECOMMENDATION: approve.
2. Approve pre-launch **full JWT rotation** (all users re-login). RECOMMENDATION: approve (pre-launch, low cost).
3. Confirm where secrets are stored post-consolidation (git-ignored `.env` + `docker compose --env-file` for now; a real secret manager is P5). RECOMMENDATION: `.env` + `--env-file` for P0, secret-manager migration in P5.
