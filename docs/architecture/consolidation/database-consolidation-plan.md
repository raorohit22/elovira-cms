# Database Consolidation & Persistence Plan (P2)

Scope: schema ownership, RLS role separation, elimination of in-memory dual-stores, and confirming the 86-migration set as the **sole** schema source (develop's 2-file schema set was on the removed branch and is **not an input** — there is nothing to unify against). No schema is modified in this phase.

## 1. Authoritative schema source

- **WINNER (sole schema source)**: `backend/src/infrastructure/database/migrations/` (86 files, 001–086, includes the RLS set 009/022 and all `his_*`/`clinic`/`inv_*` families). VERIFIED superset. Staged into `infrastructure/database/migrations/` in M3.
- **No archive needed**: the 2-file schema set (`core_platform_schema.sql`, `cms_clinical_schema.sql`) lived on the **removed** develop branch and is out of scope — nothing is archived, pulled, or referenced. *(A stale local `origin/develop` ref may still resolve in cache; it is not relied on.)* RECOMMENDATION; owner sign-off (repository-consolidation-plan M3, risk R7).
- **Application path (single)**: a freshly authored `infrastructure/scripts/run-migrations.ts` → `MigrationRunnerService` (alphabetical, `__schema_migrations` + SHA-256 checksum, per-file txn, `SET LOCAL app.bypass_rls='on'` **as `migration_user` only**). The compose `docker-entrypoint-initdb.d` mount (database-audit D5) is **removed** from the new `compose.yaml` so there is exactly one schema-creation story.

## 2. DB role separation (RECOMMENDATION — fixes TD-24 / D1)

| Role | Privileges | Used by | RLS behavior |
|---|---|---|---|
| `app_user` | DML on tenant-scoped tables; **non-superuser**; no `bypass_rls` capability in the app path | API process | RLS binds via `set_config('app.current_tenant_id', …)` per transaction; cannot self-bypass |
| `migration_user` | DDL + `SET LOCAL app.bypass_rls='on'` | `run-migrations.ts`, seeder | Bypass is scoped to the migration transaction; not reachable from app code (the app never has this role) |
| `admin_user` | superuser | Ops/backup only (`db-backup.sh`), never from the API | Full |

Changes implied (all additive until P2, none destructive):
1. New migration file (e.g., `087_create_db_roles.sql`) creating the three roles with `GRANT` sets; `app_user` gets DML, `migration_user` gets DDL + bypass flag default off.
2. `database.service.ts` connects as `app_user` by default (env `DATABASE_URL`); the runner/seeder connect as `migration_user` (env `MIGRATION_DATABASE_URL` — already present in `.env.example`).
3. `app.bypass_rls` remains in the policies **only** as a `migration_user`-settable flag; since `app_user` can never set it (no privilege), the escape hatch is inert for the app. **Do NOT drop the flag** (user rule §4D: "do not remove RLS policies blindly"); make it unreacheable by the app role instead.
4. A test role `test_rls_tenant_user` (already created ad-hoc by the e2e specs) is formalized in `compose.test.yaml`.

## 3. In-memory → Postgres authority (fixes TD-13/19/21/39)

Guiding rule: **Postgres is the single source of truth; memory is a bounded read-through cache only, and only behind an explicit test seam.**

Per-module plan (each a separable PR, in order):

| Module (VERIFIED in-memory today) | Authoritative store | Change |
|---|---|---|
| IAM users/roles (`iam.service.ts` Map) | `iam_users` / `iam_roles` / `iam_user_roles` (RLS-protected) | Make login/register read PG; keep Map as a read cache with write-through + invalidation; `IAM_PG_AUTHORITY` flip flag (auth plan Stage 2) |
| Inventory (`inventory.service.ts`) | `inv_warehouses`, `inv_stock_ledger_entries` (already written when pool present) | Drop the Map fallback for **mutations** (never write-only-to-memory); reads may cache |
| Pricing (`pricing.service.ts`) | `prc_*` | Same pattern |
| Jobs (`job-queue.service.ts`) | `jobs` / DLQ tables (PG `SKIP LOCKED` already the primary path) | Memory path retained **only** when `DATABASE_URL` is explicitly absent in unit tests (a documented `TEST_ONLY` seam, not prod) |
| Outbox (`outbox.service.ts`) | `outbox_events`, `outbox_processed_events` | Remove the `processedMap` in-memory idempotency (TD-39): `outbox_processed_events` is the authority; the map is redundant |
| Settings / workflows / others | their PG tables | Same pattern |

**"No silent switching" rule** (user rule §4E): a service must NOT branch on "pool present → PG, else memory" for write paths. Either PG is mandatory at runtime (prod) or the whole app refuses to start without `DATABASE_URL`. Memory is allowed only: (a) explicit unit-test injection, (b) a bounded read cache with TTL + invalidation.

## 4. Domain table-family consolidation

The 7 domain dedups in `domain-deduplication-plan.md` each produce a **table-family merge**:
- One-directional backfill script (retiring family → authority family), tenant-scoped, idempotent, checksummed, run as `migration_user`.
- Retiring tables set **read-only** (REVOKE DML from `app_user`), not dropped; dropped only after a deprecation window (documented per ADR).
- RLS policies for the authority family verified to bind under `app_user`; the `bypass` flag never required on the app path.
- God-repositories split as part of the same PRs: `HisRepository` (7,927 lines) and `ClinicRepository` (1,059 lines) become per-domain repositories (TD-21); `his-memory.store.ts` (2,097 lines) is deleted **after** every consumer is confirmed PG-backed (P2 close).

## 5. HA & backup

- **P5**: replace the fake "replica" (second standalone instance, database-audit D6) with real Postgres **streaming replication** (or a hosted managed-DB replica). Not P2.
- **Restore drill**: `infrastructure/scripts/db-restore.ps1` **authored fresh** (the removed develop branch had a restore script; only `db-backup` exists on disk in the backend today, so the restore script is written new under `infrastructure/`); a scheduled restore-to-scratch + checksum test added in P5; retention + offsite in P5.
- **PITR**: out of scope until a hosted DB is chosen (P5 decision).

## 6. Tests required (per item, executed)

1. **Role split**: `persistence-rls.spec.ts` run under `app_user` (non-superuser) — cross-tenant SELECT returns 0 rows; a deliberate `SET app.bypass_rls='on'` **fails for `app_user`** (proves the app role cannot self-bypass).
2. **IAM PG authority**: restart-sim e2e (register → fresh module instance → login succeeds), proving PG is the source (auth plan Stage 2 test (a)).
3. **Outbox**: `outbox_processed_events`-based idempotency survives a simulated restart (no in-memory `processedMap` reliance) — duplicate consumer invocation is skipped.
4. **Family merge**: for each of the 7 domains, a migration e2e asserting row-count + checksum parity authority-vs-source; then a cross-tenant isolation regression on the authority tables.
5. **No-silent-switching**: a build/CI assertion that no `@Optional()` DB service is used in a **write** path outside the documented `TEST_ONLY` seam (a codestyle test or manual grep-gate).

## 7. Rollback

- Role-split migration is additive (new roles + grants); rollback = `REVOKE`/`DROP ROLE` for the new roles and reconnect `app_user` (the pre-existing role). RLS policies are never dropped.
- Each family-merge backfill is one-directional and idempotent; rollback = drop the new authority reads and re-enable the source tables' DML (only safe before the source tables are set read-only; after that, the merge is forward-only).
- `IAM_PG_AUTHORITY` flag gives a one-release rollback window for the IAM flip.

## 8. Sign-offs needed

1. Approve the 3-role model (`app_user`/`migration_user`/`admin_user`) and making `bypass_rls` app-unreachable (do NOT drop the flag). RECOMMENDATION: approve.
2. Approve **Postgres-mandatory at runtime** (API refuses to boot without `DATABASE_URL` in prod) — kills the silent memory-switch. RECOMMENDATION: approve; keep a `TEST_ONLY` seam for unit tests.
3. Approve the 86-migration set as the **sole authoritative schema source** (develop's 2-file set is gone with the removed branch — nothing to archive; infra scripts authored fresh). RECOMMENDATION: approve.
4. Approve the 7 domain table-family merges (see `domain-deduplication-plan.md` authority picks).
