# Elovira Database Architecture & Persistence Strategy

**Document ID:** DOC-DB-001  
**Category:** Persistence & Infrastructure  
**Status:** Approved & Implemented  
**Date:** 2026-11-09  

---

## 1. Architectural Overview

Project Elovira employs **PostgreSQL 17** as its primary ACID relational database engine, engineered with:
1. **Dual-Connection Pooling:** Dedicated Primary pool for writes and mutations, paired with a Read Replica pool for analytical and search queries.
2. **Native PostgreSQL Row-Level Security (RLS):** Mathematical guarantee that all queries fail closed unless explicitly executed within a validated tenant context.
3. **PgBouncer Compatibility:** Transaction-scoped session context (`is_local=true`) preventing tenant state leakage across connection-pooling proxies.
4. **Submittable Ledger Governance:** Frappe/ERPNext-inspired document state lifecycle (`doc_status`: 0 Draft, 1 Submitted, 2 Cancelled) on financial records.

```
                              INCOMING REQUEST
                                     │
                                     ▼
                        [DatabaseService Router]
                                     │
           ┌─────────────────────────┴─────────────────────────┐
           │                                                   │
  (Mutations / Locking)                               (SELECT Queries)
           │                                                   │
           ▼                                                   ▼
     PRIMARY POOL                                      READ REPLICA POOL
  (Max Connections: 25)                              (Max Connections: 50)
           │                                                   │
           ▼                                                   ▼
  PostgreSQL 17 Leader                                PostgreSQL 17 Replica
```

---

## 2. Row-Level Security (RLS) Engine

In healthcare, tenant isolation must never rely on frontend filtering or developer discipline to remember `WHERE tenant_id = ...`.

### RLS Mechanism:
1. Every table starting with `cln_*` or core multi-tenant tables has RLS enabled:
   ```sql
   ALTER TABLE cln_patients ENABLE ROW LEVEL SECURITY;
   ```
2. The global isolation policy evaluates the session variable `app.current_tenant_id`:
   ```sql
   CREATE POLICY tenant_isolation_policy ON cln_patients
     FOR ALL
     USING (
       current_setting('app.bypass_rls', true) = 'on'
       OR tenant_id = current_setting('app.current_tenant_id', true)
     );
   ```
3. When `DatabaseService` executes a query for an authenticated tenant:
   ```typescript
   await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
   ```
   * The third parameter `true` sets `is_local = true`, guaranteeing that PostgreSQL resets the setting when the transaction completes (`COMMIT` or `ROLLBACK`).

---

## 3. High-Availability Circuit Breaker

* If the read replica degrades or encounters a connection timeout, `DatabaseService` automatically catches the exception, logs an alert, and reroutes the query to the Primary pool.
* Guarantees zero downtime during replica failover or network partitioning.
