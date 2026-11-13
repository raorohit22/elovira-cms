# Security Audit — Phase 0

Controls below are **verified against source** where labelled VERIFIED. "Control exists" is never treated as "control is effective." No scan was executed; this is static inspection only.

## 1. VERIFIED controls (real, not just folders)

| Control | Evidence | Notes |
|---|---|---|
| Helmet headers (HSTS, XSS, MIME sniffing) | `main.ts:49` | VERIFIED |
| Global DTO validation (whitelist + transform) | `main.ts:60` + `common/pipes/validation.pipe.ts` | VERIFIED |
| Default-deny auth (401 unless `@Public()`) | `common/guards/default-deny-auth.guard.ts` | VERIFIED; `@Public` surface: health, iam login/register, teams invitation-accept (3 controller files) |
| Fail-closed RBAC (403 when non-public route lacks `@RequirePermissions`) | `common/guards/rbac.guard.ts` lines 66–75 | VERIFIED; wildcard `domain:*` matching; SuperAdmin bypass |
| Rate limiting (multi-tier) | `ThrottlerGuard` + `ThrottlerModule` in `app.module.ts`, config `app.throttler.*` | VERIFIED |
| Password hashing | `iam/services/password.service.ts` — bcryptjs cost 12 | VERIFIED (docs falsely claim Argon2id) |
| Token revocation + brute-force lockout | Redis `blacklist:token:<jti>` + 5-fail/300s lockout in `iam.service.ts` lines 208–272, 403–469 | VERIFIED |
| Constant-time signature compare | `token.service.ts:150–157` `crypto.timingSafeEqual` | VERIFIED |
| SSRF protection | `common/security/ssrf-validator.ts` (462 lines; loopback/RFC1918/metadata checks) wired into `webhooks/webhook.service.ts` | VERIFIED |
| Path-traversal on file storage | `files/file-storage.service.ts:128–134` `path.basename` + charset replace, `tenants/{id}/files/{fileId}` prefix | VERIFIED |
| Tenant RLS (SQL level) | 86 migrations; 233 `FORCE RLS`, 201 policies | VERIFIED — but see §2 (bypass + client-supplied tenant) |
| Transaction-local tenant binding | `database.service.ts:248–273` `set_config(..., true)` per transaction | VERIFIED, PgBouncer-safe |

## 2. CRITICAL / HIGH findings

| ID | Finding | Evidence | Severity |
|---|---|---|---|
| SEC-1 | **Client-controlled tenant context.** 64 source files derive tenant from unauthenticated `x-tenant-id` header → ALS → `DatabaseService.query(..., tenantId)` → RLS session value. JWT `tenantId` claim (`token.service.ts:39`) is **never cross-checked** against the header. Any authenticated user can read another tenant's data. Background jobs inherit it via `RequestContext.getTenantId() \|\| 'system'` (`job-queue.service.ts:78`). | VERIFIED | **CRITICAL** |
| SEC-2 | **Hardcoded production JWT secret.** `.env.docker:14` and `docker-compose.yml:22`: `JWT_SECRET=production_enterprise_super_secret_jwt_key_32chars_min!`; code fallback `'fallback-secret-key-123456'` at `token.service.ts:77` (no startup refusal when the env var is missing). Also, historically, the (now-**removed** and out-of-scope) develop-branch fallback `'elovira-enterprise-secret-key-change-in-prod'` in `apps/api/.../auth.service.ts` — **nothing to act on there** (branch gone); the freshly authored auth stack must not introduce any such fallback (see `secret-rotation-plan.md` CR-3, closed). | VERIFIED | **CRITICAL** |
| SEC-3 | **Wildcard CORS with credentials.** `CORS_ORIGINS=*` (compose line 23, `.env.docker:16`) + `app.enableCors({credentials:true})` — combined, `*` + credentials is an unsafe combination (browsers reject `*` with credentials, so the effective behavior is undefined/denied depending on client). | VERIFIED | HIGH |
| SEC-4 | **Real-looking credentials in templates.** `.env.example` ships `DATABASE_URL=app_user:app_user_secure_pass_2026@...` and `MIGRATION_DATABASE_URL=postgres:postgres@...`; S3 `minioadmin/minioadmin`; compose inlines `POSTGRES_PASSWORD: postgres` ×2, `DB_PASSWORD=postgres`. | VERIFIED | HIGH |
| SEC-5 | **RLS `app.bypass_rls` backdoor** in every policy; used by migration runner + seeder; no role separation (app, migration, admin) — see `database-audit.md` D1. | VERIFIED | HIGH |
| SEC-6 | **In-memory IAM authority** — user/role Map with fire-and-forget PG writes; restarts lose logins; multi-pod disjoint state (availability + integrity, and the RLS "protected" IAM tables are not the source of truth). | VERIFIED | HIGH |
| SEC-7 | **Secrets baked into the Docker image.** `.dockerignore` excludes `.env` but explicitly re-includes `!.env.example` and `!.env.docker`. | VERIFIED | HIGH |
| SEC-8 | **`scripts/write-file.js`** decodes base64 and writes to an arbitrary filesystem path — a backdoor-shaped tooling artifact left in the repo. | VERIFIED | HIGH (hygiene) |
| SEC-9 | **Live DB dumps on disk** in `backend/storage/backups/**/*.sql` (168 KB × 2 + tenant snapshots). No VCS today, but a one-`git init` away from committing sensitive data. | VERIFIED | HIGH |
| SEC-10 | **Unversioned secrets in `.env`** (dev: `JWT_SECRET=development_fallback_...`, `postgres/postgres` DB creds, S3 minioadmin). | VERIFIED | MEDIUM |

## 3. Missing controls (NOT FOUND)

| Gap | Severity |
|---|---|
| Secret management (no vault / no `.env` templating with real placeholders / no rotation procedure) | HIGH |
| Monitoring / observability (no tracing, no structured-log shipping, no APM; only per-request correlation IDs) | MEDIUM |
| Backup-restore verification (no PITR, no restore drill, no retention) | MEDIUM |
| Audit logging beyond the `audit` module (which is itself unverified as effective) | MEDIUM |
| Branch protection / PR review (repo is a local shell; CI workflows exist but are inactive because the folder is not the git root) | HIGH |
| Dependency audit step in CI (backend `ci.yml` has none) | MEDIUM |
| Real streaming replication (compose "replica" is a second standalone instance) | MEDIUM |
| CSRF (irrelevant for a token API, but note `credentials:true` CORS invites confusion) | LOW |
| File-upload content validation (MIME sniffing, size limits beyond app code) | MEDIUM |

## 4. Verification status

- This phase **did not execute** the backend test suites, `verify-cms.ts`, `export-openapi.ts`, any backup/restore, or any secret-scan. All "tests passed" / "production ready" statements in `docs/` and `PROJECT_WORK_COMPLETED_TO_DATE.txt` are therefore **DOCUMENTED ONLY / UNVERIFIED**.
- The 159 specs and 6 e2e specs are structurally real (sampled 8 in Phase 0), but "real test files exist" ≠ "tests pass" ≠ "the system is secure."
- Live-DB e2e suites require a PostgreSQL at `localhost:5432/enterprise_core` (default creds) and will hard-fail without one.

## 5. Remediation map (details in `../architecture/consolidation/`)

- **SEC-1 (tenant spoofing)** → `tenant-isolation-remediation-plan.md`
- **SEC-2/4/10 (secrets & credentials)** → `secret-rotation-plan.md`
- **SEC-5 (RLS bypass)** → `database-consolidation-plan.md` (role separation)
- **SEC-6 (in-memory IAM)** → `domain-deduplication-plan.md` + `database-consolidation-plan.md`
- **SEC-3/7/8/9 (CORS, image secrets, tooling, dumps)** → `repository-consolidation-plan.md` (git hygiene + `.gitignore`)

**Do not** treat this file as a sign-off. It is a static inspection baseline; every CRITICAL/HIGH item needs a live reproduction + fix + regression test before Phase 2 close.
