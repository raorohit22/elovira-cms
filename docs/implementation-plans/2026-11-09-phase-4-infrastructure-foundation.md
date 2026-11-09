# Implementation Plan: Phase 4 — Infrastructure & Database Persistence Foundation

**Document ID:** IMP-2026-11-09-003  
**Target Subsystems:** Docker Compose, PostgreSQL 17 RLS Engine, Redis 7, Migration Runner, CMS Relational Schema, Backup Scripts  
**Status:** In Execution  
**Author:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Objective
Establish the containerized infrastructure, database persistence engine, native Row-Level Security (RLS) policies, database migration runner, baseline seeder, and disaster recovery procedures for Project Elovira's Clinic Management System (CMS).

## 2. Business & Engineering Context
Elovira requires an enterprise-grade persistence foundation running on **PostgreSQL 17** with:
- Dual-connection pooling (Primary write pool + Read replica pool).
- Native Row-Level Security (RLS) on all tenant tables to strictly eliminate cross-tenant data leakage.
- Dedicated Redis 7 infrastructure for caching, pub/sub, and BullMQ job queues.
- PgBouncer compatibility (session-scoped variables via `is_local=true`).
- Reproducible, automated SQL migration runner with SHA-256 checksum verification.
- Verified backup and recovery automation scripts.

## 3. Scope (Strictly CMS - Hospital Inpatient Excluded)
In accordance with [ADR-001-CMS](file:///C:/Users/Administrator/Downloads/elovira/docs/architecture/reference-audit/decisions/ADR-001-CMS-scope.md):
- **Included:** Core platform tables (`core_*`), identity, tenancy, audit logs, outbox, numbering, and all 28 Outpatient Clinic Management System tables (`cln_*`: patients, contacts, practitioners, appointments, live OPD queue, encounters, vitals, medical history, allergies, ICD-10 diagnoses, electronic prescriptions, laboratory orders/results, clinic pharmacy formulary/batches, minor procedures, tariffs, invoices, cashier payments).
- **Excluded:** Inpatient hospital modules (`his_*`: Wards, Operating Theatres, Cath Lab, Blood Bank, Daycare Surgery).

## 4. Deliverables to Author
1. **Docker Infrastructure (`infrastructure/docker/`):**
   - `compose.yaml`: PostgreSQL 17 Leader (`5432`), PostgreSQL 17 Read Replica (`5433`), Redis 7 (`6379`), PgBouncer (`6432`), Mailpit (`1025`/`8025`).
   - `compose.test.yaml`: Isolated test database and Redis for automated integration tests.
   - `api/Dockerfile`: Multi-stage Node 22 build with non-root runner, dumb-init signal forwarding.
   - `web/Dockerfile`: Multi-stage build with Nginx Alpine for React 19 web app.
   - `nginx/nginx.conf`: Nginx reverse proxy configuration with security headers (HSTS, CSP, X-Frame-Options).
2. **Database Migrations (`infrastructure/database/migrations/`):**
   - `001_core_platform_schema.sql`: System tenants, organizations, users, RBAC roles, permissions, audit hash chaining, transactional outbox, sequential numbering series.
   - `002_cms_clinical_schema.sql`: Complete 28-module CMS schema with constraints, foreign keys, indexes, and RLS policies.
3. **Database Scripts & Tooling (`infrastructure/scripts/`):**
   - `run-migrations.ts`: Standalone TypeScript runner scanning migrations and recording checksums in `__schema_migrations`.
   - `run-seed.ts`: Provisions default system tenant, default administrator, CMS RBAC roles, default tariffs, and numbering counters.
   - `db-backup.ps1`: Automated physical database backup script using `pg_dump` with SHA-256 verification.
   - `db-restore.ps1`: Validated database restoration script.
4. **Engineering Documentation (`docs/database/` & `docs/infrastructure/`):**
   - `docs/database/database-architecture.md`
   - `docs/database/schema-design.md`
   - `docs/database/backup-and-recovery.md`
   - `docs/infrastructure/docker.md`
   - `docs/infrastructure/local-development.md`

## 5. Security & Isolation Controls
- All multi-tenant tables enforce `ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`.
- RLS policies assert `tenant_id = current_setting('app.current_tenant_id', true) OR current_setting('app.bypass_rls', true) = 'on'`.
- Secrets are injected via `.env` (validated against `.env.example`); zero hardcoded secrets.

## 6. Acceptance Criteria
- Docker Compose configuration validates cleanly.
- Migration runner compiles and parses all SQL files.
- Seeder provisions default credentials cleanly.
- Database documentation provides clear entity-relationship maps.
- All files pass TypeScript typechecks and are committed to `develop`.
