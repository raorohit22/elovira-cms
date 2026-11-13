# Database Audit — Phase 0

Engine: PostgreSQL 17 (compose image `postgres:17-alpine`; docs reference local PG 18 — discrepancy). Access: raw SQL via `pg` Pool; **no ORM**.

## 1. Schema & migrations (VERIFIED)

- **86 migration files** in `backend/src/infrastructure/database/migrations/` (001–086), run by `migration-runner.service.ts`: alphabetical order, `__schema_migrations` + SHA-256 checksums, per-file transaction, `SET LOCAL app.bypass_rls = 'on'` during DDL.
- `009_row_level_security.sql` loops **54** core tables: `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` + one permissive policy each.
- HIS/clinic table policies live in their own migrations (e.g., `036_his_inventory_management.sql:28–30`, `022_child_tables_tenant_isolation_and_rls.sql` backfills `tenant_id` NOT NULL on 3 child tables).
- Schema-wide: **233 `FORCE ROW LEVEL SECURITY`** and **201 `CREATE POLICY`** statements. RLS is real, not aspirational.
- *[Historical — branch REMOVED 2026-11-09, out of scope]* The develop branch had a *different, smaller* schema set: `infrastructure/database/migrations/core_platform_schema.sql` + `cms_clinical_schema.sql` (2 files, VERIFIED at discovery). It is no longer an input: the **86-migration set on disk in `backend/` is the sole schema source** and the target `infrastructure/` is authored fresh (a stale local `origin/develop` ref may still resolve in cache — do not rely on it).

## 2. Runtime access layer (VERIFIED, `database.service.ts`, 408 lines)

- Dual pool: primary + optional replica; SELECT auto-routing with `FOR UPDATE`/`FOR SHARE`/`INSERT` exclusions (lines 175–187); circuit-breaker failover to primary (204–226).
- Tenant binding: every tenant-scoped query wrapped `BEGIN; SELECT set_config('app.current_tenant_id', $1, true); <query>; COMMIT` (lines 248–273). `is_local=true` → session-local, PgBouncer transaction-pooling-safe.
- `base.postgres.repository.ts` (76 lines): fail-fast pool check, parameterized execution, error mapping.
- `scoped-repository.base.ts` (334 lines): generic CRUD, camel↔snake mapping, tenant fail-closed `resolveTenantId`, replica read routing, **in-memory fallback in non-production** (this last point is the root of the dual-store problem).

## 3. Integrity risks (VERIFIED)

| # | Risk | Evidence | Severity |
|---|---|---|---|
| D1 | **Permissive RLS policy with `app.bypass_rls` backdoor** in all 201 policies: `USING (tenant_id = current_setting('app.current_tenant_id', true) OR current_setting('app.bypass_rls', true)='on')` | `009_row_level_security.sql`; used by `migration-runner.service.ts:98`, `database-seeder.service.ts:31` | HIGH — any code path that sets the flag defeats isolation; superuser roles bypass RLS entirely |
| D2 | **Client-supplied RLS tenant value** (header → `DatabaseService.query` tenant param) | 64 files, see `backend-audit.md` §4 | CRITICAL (cross-tenant) |
| D3 | **In-memory fallback dual-store**: services use `@Optional() dbService`; without a live pool, data lives only in `Map`s and is lost on restart; Postgres and memory can diverge silently (inventory, pricing, outbox, jobs, **IAM users**) | `inventory.service.ts`, `iam.service.ts` | HIGH — financial/clinical data integrity |
| D4 | IAM authoritative store is memory, not the RLS-protected PG tables | `iam.service.ts` lines 71–72, 140–174 | HIGH |
| D5 | Compose mounts raw migration files to `docker-entrypoint-initdb.d` (initdb-only semantics) instead of the migration runner → **second, divergent application path** for schema creation | `docker-compose.yml` postgres volume mount | MEDIUM |
| D6 | The "replica" service is a standalone second initdb'd instance, **not streaming replication** | `docker-compose.yml` | MEDIUM (misleading HA claim) |
| D7 | Live DB dumps in `backend/storage/backups/**/*.sql` (2 × 168 KB + dozens of tenant snapshots) | disk inspection | HIGH if ever versioned (P0 git hygiene) |
| D8 | Triple GL/invoice/inventory table families with independent RLS policies per family | `036_his_inventory_management.sql`, `055_his_general_ledger.sql`, `inv_*` vs `his_inventory_*` vs `his_*` | HIGH (ownership) |
| D9 | `persistence-rls.spec.ts` / concurrency e2e hardcode `localhost:5432/enterprise_core` default credentials | spec files | MEDIUM (CI must provision) |

## 4. Missing constraints / unclear ownership (VERIFIED observations)

- No evidence of cross-tenant uniqueness constraints beyond tenant-scoped RLS (e.g., a global patient-MRN collision across tenants is invisible to the schema).
- `his-memory.store.ts` (2,097 lines) is a parallel "database" seeded with "realistic enterprise hospital entities" — PLACEHOLDER data, no ownership or lifecycle semantics.
- Duplicate domain tables mean unclear write ownership: which module owns a patient row — `clinic/02` or `his/patient-registration-and-directory`? No documented answer.

## 5. Migration strategy & data (status)

No production data exists (pre-DB-launch state is plausible; **UNVERIFIED** — the 168 KB dumps may contain seeded test data; treat as sensitive regardless). No backup/restore drill, no retention policy, no PITR. `db-backup.sh` = `pg_dump` to a local directory with sha256 printed. RECOMMENDATION: restoration test + offsite copy in P5.

## 6. Target model (RECOMMENDATION, detail in `../architecture/consolidation/database-consolidation-plan.md`)

- Three DB roles: `app_user` (RLS-bound, no bypass), `migration_user` (bypass-capable, used only by runner), `admin_user` (superuser, ops-only, not reachable from app code).
- Remove `bypass_rls` from application policies' default path; if needed for seeder, scope it to a separate schema/role.
- Collapse the triplicated domains to one table family per domain; backfill from duplicate families in one direction, deprecate the others.
- Make PostgreSQL mandatory at runtime (drop in-memory fallback or confine it to an explicit `TEST_ONLY` seam).
