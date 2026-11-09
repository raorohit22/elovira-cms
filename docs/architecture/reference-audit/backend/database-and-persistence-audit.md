# Backend Database & Persistence Audit (`backend`)

**Document ID:** AUD-BE-004  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

This audit assesses the database persistence architecture of the backend reference. Built on **PostgreSQL 17/18** using the native Node.js driver (`pg` v8.23.1), the reference implements enterprise connection pool management, read-replica query routing, and native PostgreSQL Row-Level Security (RLS). 

However, it relies heavily on raw parameterized SQL strings embedded in repositories (such as `HisRepository` at 7,927 lines), requiring an improved schema migration and type-safety strategy for Elovira.

---

## 2. PostgreSQL Connection Architecture (`DatabaseService`)

The core database engine is implemented in `src/infrastructure/database/database.service.ts`:

```
                                  DATABASE SERVICE
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
         PRIMARY CONNECTION POOL                        READ REPLICA POOL
     (Writes, Mutations, Transactions)               (SELECT Queries Offloading)
                 │                                               │
                 ▼                                               ▼
         PostgreSQL 17 Leader                            PostgreSQL 17 Replica
```

### Key Capabilities Verified in Source:
1. **Intelligent Query Routing:** Automatically inspects incoming SQL strings via `isReadOnlyQuery(sql)`. If the statement starts with `SELECT` and does not contain locking clauses (`FOR UPDATE`, `FOR SHARE`), it is routed to the Read Replica pool.
2. **High-Availability Circuit Breaker:** If a read query fails on the read replica, the service automatically fails over to the Primary pool, ensuring zero downtime.
3. **PgBouncer Transaction Pooling Compatibility:** Uses session configuration `set_config('app.current_tenant_id', $1, true)` with `is_local = true` so tenant state is scoped strictly to the current database transaction and does not leak across pooled PgBouncer connections.

---

## 3. Base Repository & Error Translation (`BasePostgresRepository`)

Implemented in `src/infrastructure/database/base.postgres.repository.ts` and `database.exceptions.ts`:
* **Fail-Fast Connection Checks:** Explicitly validates that the active connection pool is healthy before executing queries; raises `DatabaseConnectionException` (HTTP 503) if the database is unreachable.
* **Error Translation (`mapPostgresError`):**
  * PostgreSQL Error Code `23505` (`unique_violation`) $\rightarrow$ HTTP 409 Conflict (e.g. Duplicate MRN or user email).
  * PostgreSQL Error Code `23503` (`foreign_key_violation`) $\rightarrow$ HTTP 400 Bad Request (e.g. Invalid patient ID or doctor ID).
  * PostgreSQL Error Code `23514` (`check_violation`) $\rightarrow$ HTTP 400 Bad Request (e.g. Negative billing balances).
  * PostgreSQL Error Code `57014` (`statement_timeout`) $\rightarrow$ HTTP 504 Gateway Timeout.

---

## 4. Database Schema Structure & Table Prefix Taxonomy

The database schema is organized logically by functional subsystem prefixes:

| Subsystem Prefix | Scope | Example Tables | Key Columns & Constraints |
| :--- | :--- | :--- | :--- |
| `core_` / Base | Enterprise platform core | `tenants`, `users`, `roles`, `role_permissions`, `audit_logs` | `id` (VARCHAR/UUID), `tenant_id`, `created_at`, `updated_at`. RLS enabled. |
| `cln_` | Clinic Management System | `cln_patients`, `cln_appointments`, `cln_encounters`, `cln_vitals`, `cln_invoices` | Scoped by `tenant_id`. Foreign keys enforce referential integrity between encounters and patients. |
| `his_` | Hospital Information System | `his_patients`, `his_wards`, `his_beds`, `his_admissions`, `his_ot_schedules`, `his_blood_units` | Scoped by `tenant_id` and `facility_id`. Complex composite indices on `(tenant_id, status)`. |

---

## 5. Schema Migration & Seeder Verification

* **Migration Runner (`MigrationRunnerService`):**
  * Maintains an immutable audit table `__schema_migrations` tracking `version`, `name`, `checksum` (SHA-256), and `executed_at`.
  * Executes each migration script within an atomic transaction (`BEGIN` / `COMMIT`).
  * Run via CLI script: `scripts/run-migrations.ts`.
* **Database Seeder (`DatabaseSeederService`):**
  * Seeds the baseline `system` tenant and standard RBAC roles (`SuperAdmin`, `Admin`, `Member`).
  * Bypasses RLS during administrative bootstrap via `SET LOCAL app.bypass_rls = 'on'`.
  * Run via CLI script: `scripts/run-seed.ts`.
* **Physical Backup Automation (`scripts/db-backup.ps1`):**
  * Executes automated `pg_dump` with SHA-256 integrity hash verification and timestamped archive retention.

---

## 6. Technical Debt & Elovira Persistence Recommendations

1. **Repository Decomposition:** `HisRepository` (7,927 lines) is a critical maintenance bottleneck. In Elovira, this monolithic repository must be broken down into granular, domain-scoped repositories (`PatientRepository`, `WardRepository`, `AppointmentRepository`) housed inside each module's `infrastructure/repositories/` folder.
2. **Schema Type Safety:** While raw SQL provides high performance and direct RLS control, it lacks compile-time validation of column names. Elovira should evaluate a lightweight, zero-overhead type-safe query builder (such as **Kysely**) running on top of the established PostgreSQL connection pool to provide compile-time SQL type safety while preserving raw SQL power and RLS guarantees.
