# Backend Multi-Tenant Isolation Audit (`backend`)

**Document ID:** AUD-BE-006  
**Target Repository:** `C:\Users\Administrator\Downloads\backend`  
**Auditor:** Elovira Architecture Group  
**Date:** 2026-11-09  

---

## 1. Executive Summary

Elovira is designed to support multiple hospital networks, independent clinic chains, and medical institutions. In healthcare software, multi-tenant data leakage is a critical compliance violation under India's DPDP Act and international regulations.

This audit evaluates the multi-tenant isolation mechanisms implemented in the backend reference, specifically:
- Thread-local execution context via Node's native `AsyncLocalStorage`.
- Tenant context extraction and propagation.
- PostgreSQL Native Row-Level Security (RLS) enforcement.
- Cross-tenant data leakage prevention across async background workers and caching layers.

---

## 2. Request Scoping via AsyncLocalStorage (`RequestContext`)

The reference implements thread-local context isolation in `src/common/context/request-context.ts` and `request-context.middleware.ts`:

```typescript
export interface RequestStore {
  requestId: string;
  correlationId: string;
  tenantId?: string;
  user?: AuthenticatedUser;
  timestamp: number;
}

export class RequestContext {
  private static readonly storage = new AsyncLocalStorage<RequestStore>();

  static run<R>(store: RequestStore, callback: () => R): R {
    return this.storage.run(store, callback);
  }

  static getTenantId(): string | undefined {
    return this.storage.getStore()?.tenantId;
  }
}
```

### Context Initialization Flow:
1. `RequestContextMiddleware` intercepts every incoming HTTP request.
2. Extracts tenant identity from:
   * Header `x-tenant-id` (validated against user's permitted organizations).
   * Verified claims in the authenticated JWT token.
   * Hostname / subdomain mapping (e.g. `apollo.elovira.health`).
3. Executes the entire downstream middleware, guard, controller, and repository pipeline inside `RequestContext.run(store, next)`.
4. Guarantees that any service in the call stack can resolve the active `tenantId` without requiring parameter drilling.

---

## 3. Database Layer: PostgreSQL Row-Level Security (RLS)

The backend reference enforces isolation directly at the database engine boundary:

```sql
-- PostgreSQL RLS Policy Definition (Reference Pattern)
ALTER TABLE his_patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_patients
  FOR ALL
  USING (
    current_setting('app.bypass_rls', true) = 'on'
    OR tenant_id = current_setting('app.current_tenant_id', true)
  );
```

### Transaction Boundary Scoping (`DatabaseService`):
When a query is executed, `DatabaseService` sets the local session setting within the transaction:
```typescript
await client.query("SELECT set_config('app.current_tenant_id', $1, true)", [tenantId]);
```
* **Parameter `is_local = true`:** Guarantees that the session variable is automatically cleared when the transaction ends (`COMMIT` / `ROLLBACK`).
* **PgBouncer Safety:** Prevents tenant context leakage when database connections are reused across different tenants in PgBouncer transaction-pooling mode.

---

## 4. Cache & Queue Isolation Audit

1. **Redis Cache Isolation:**
   * All cache keys in `RedisService` must be partitioned by tenant prefix: `tenant:{tenantId}:{module}:{key}` (e.g. `tenant:tenant_apollo:patients:mrn:10042`).
   * Prevents cross-tenant cache collisions or data retrieval from adjacent tenant stores.
2. **Background Jobs & Worker Context:**
   * When jobs are pushed to BullMQ / Redis queues (`JobsModule`), the active `tenantId` is serialized into the job payload metadata.
   * When a background worker processes the job, it re-establishes the `RequestContext` with that `tenantId` before invoking domain services or database queries.

---

## 5. Potential Leakage Risks & Remediation

| Leakage Vector | Risk Level | Reference Mechanism | Elovira Hardened Standard |
| :--- | :--- | :--- | :--- |
| **Missing WHERE Clauses in Raw SQL** | **High** | Protected by PostgreSQL RLS if enabled; vulnerable if RLS is bypassed. | Mandatory RLS on all relational tables; automated CI tests verifying cross-tenant queries return 0 rows. |
| **Unbounded Admin Endpoints** | **Medium** | System tenant (`system`) bypasses tenant filters. | Strict RBAC assertion verifying caller holds `SuperAdmin` role before allowing cross-tenant aggregation. |
| **Direct File Storage URLs** | **Medium** | Files uploaded to local disk or S3 bucket. | Object storage paths must include tenant partition: `s3://bucket/{tenantId}/uploads/{uuid}` with signed URLs. |

---

## 6. Tenant Isolation Verification in Elovira

Elovira will maintain a dedicated automated integration test suite (`tests/integration/tenant-isolation.spec.ts`) that:
1. Seeds data for `Tenant_Alpha` and `Tenant_Beta`.
2. Authenticates as a user belonging to `Tenant_Alpha`.
3. Attempts to read, update, or delete records belonging to `Tenant_Beta`.
4. Asserts that all queries return 404 Not Found or empty result sets, with zero leakage.
