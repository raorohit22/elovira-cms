/**
 * Tenant header contract.
 *
 * The `x-tenant-id` header is UNTRUSTED input. Per the Phase 1 security
 * baseline it is accepted ONLY as a hint that must match the authenticated
 * JWT `tenantId` claim; a mismatch or an unauthenticated tenant-scoped
 * request is rejected with 401/403. This type documents the wire shape.
 */

import type { TenantId } from '@elovira/shared-types';

/** Wire name of the untrusted tenant hint header. */
export const TENANT_HEADER = 'x-tenant-id';

/**
 * @returns the tenant hint parsed from headers, or undefined if absent.
 * Never throws; malformed values are ignored (the authoritative tenant is
 * always the JWT claim).
 */
export function readTenantHint(headers: Record<string, string | undefined>): TenantId | undefined {
  const raw = headers[TENANT_HEADER];
  return raw ? (raw as TenantId) : undefined;
}
