/**
 * Tenant-scoping primitives shared across API contracts and Web data sources.
 *
 * These are transport-agnostic: they describe WHICH tenant a query belongs to,
 * not WHERE the tenant value comes from. The authoritative tenant for a
 * request is resolved server-side from the signed JWT; client-sent tenant
 * hints are never trusted (see docs/security/security-baseline.md, SEC-1).
 */

import type { TenantId } from './ids';

/** A multi-tenant filter criterion attached to a data access call. */
export interface TenantScope {
  tenantId: TenantId;
}

/**
 * Discriminated union representing the result of a tenant resolution: either
 * a concrete tenant, or an explicit "no tenant context" (e.g. public/system
 * callers that must be rejected for tenant-scoped operations).
 */
export type TenantContext =
  | { status: 'scoped'; tenantId: TenantId }
  | { status: 'missing' };
