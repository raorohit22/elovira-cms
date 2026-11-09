# CI/CD Pipeline Architecture — Elovira Enterprise Platform

**Document Version:** 1.0.0  
**Status:** Approved  
**Classification:** Engineering Architecture & Operations

---

## 1. Overview & Architectural Principles

The Elovira Clinic Management System (CMS) platform enforces continuous integration and delivery quality gates using **GitHub Actions**. All code modifications are subjected to strict automated verification before being merged into protected branches (`main`, `develop`).

```mermaid
flowchart TD
    subgraph Developer["Local Workstation"]
        Dev["Git Commit & Push"]
    end

    subgraph PR["Pull Request Gate (.github/workflows/pull-request.yml)"]
        Fmt["Prettier Format Check"]
        Type["Strict TypeScript Compilation"]
        Test["Unit & Logic Tests (Vitest)"]
        Audit["Dependency Vulnerability Audit"]
    end

    subgraph CI["Main/Develop CI Harness (.github/workflows/ci.yml)"]
        Valid["Hygiene & Tests"]
        subgraph Services["Ephemeral Services"]
            PG["PostgreSQL 17 Container"]
            RD["Redis 7 Container"]
        end
        Migrate["Execute Migrations (pnpm db:migrate)"]
        Seed["Execute Seeder (pnpm db:seed)"]
        Verify["Verify RLS & Table Schema"]
    end

    subgraph Security["Security & Compliance (.github/workflows/security-scan.yml)"]
        CodeQL["GitHub CodeQL Static Analysis"]
    end

    Dev --> PR
    PR --> Fmt & Type & Test & Audit
    Dev --> CI
    CI --> Valid --> Services --> Migrate --> Seed --> Verify
    CI --> Security
```

---

## 2. Workflows & Trigger Matrix

| Workflow File       | Purpose                                                            | Triggers                                    | Concurrency Policy                                         |
| :------------------ | :----------------------------------------------------------------- | :------------------------------------------ | :--------------------------------------------------------- |
| `pull-request.yml`  | Validates PR hygiene, type safety, and unit tests                  | `pull_request` to `main`, `develop`         | `pr-${{ workflow }}-${{ head_ref }}` (Cancel in progress)  |
| `ci.yml`            | Runs full validation + live PostgreSQL 17 / Redis 7 migration test | `push` to `main`, `develop`                 | `ci-${{ workflow }}-${{ ref }}` (Cancel in progress)       |
| `docker-build.yml`  | Validates multi-stage Docker builds for API and Web                | PR / Push touching Docker / apps / packages | `docker-${{ workflow }}-${{ ref }}` (Cancel in progress)   |
| `security-scan.yml` | CodeQL static code security analysis                               | Push, PR to `main`/`develop`, Weekly cron   | `security-${{ workflow }}-${{ ref }}` (Cancel in progress) |

---

## 3. Ephemeral Integration Test Harness

The `ci.yml` workflow spins up real Docker service containers on Ubuntu runner hardware:

1. **PostgreSQL 17 Alpine:**
   - Pre-configured with database `elovira_core` and user `postgres`.
   - Healthcheck: `pg_isready -U postgres` ensures the daemon is ready before running commands.
   - Executes `pnpm db:migrate`:
     - Applies `core_platform_schema.sql` (system tables, tenant partitions, RBAC, hash chaining, outbox, numbering series).
     - Applies `cms_clinical_schema.sql` (28 outpatient CMS tables, constraints, foreign keys, RLS policies).
     - Records and verifies SHA-256 migration checksums in `__schema_migrations`.
   - Executes `pnpm db:seed`:
     - Seeds default tenants, admin accounts, clinical roles, numbering series counters, and tariff schedules.
   - Executes post-migration SQL verification checking table counts and ensuring Row-Level Security (`rowsecurity = true`) is active on all clinical tables.

2. **Redis 7 Alpine:**
   - Healthcheck: `redis-cli ping` ensures memory cache readiness for queue and caching layers.

---

## 4. Local Pre-Flight Verification

Before pushing to GitHub, developers can run the identical CI quality checks locally:

```powershell
# 1. Code style verification
pnpm format:check

# 2. Strict TypeScript typecheck across all packages
pnpm typecheck

# 3. Unit test execution
pnpm test

# 4. Optional: run database migrations against local Docker containers
pnpm docker:up
pnpm db:migrate
pnpm db:seed
```
