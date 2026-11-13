/**
 * @fileoverview Authoritative Tenant Resolution
 * @module common/security/tenant-resolution
 * @description
 * SECURITY (SEC-1 remediation). Single source of truth for "which tenant is
 * this request acting for?".
 *
 * The model enforced here:
 * 1. The SIGNED JWT `tenantId` claim is the ONLY authoritative tenant source.
 *    It is established by TokenAuthMiddleware after signature verification.
 * 2. The untrusted `x-tenant-id` header is treated as a CONVENIENCE HINT only.
 *    - On AUTHENTICATED requests: the hint must exactly match the token
 *      claim; a mismatch is rejected with 403 (SEC-1 regression guard).
 *    - On UNAUTHENTICATED requests: the hint carries zero authority. It may
 *      populate a *display* context but must NEVER determine the database
 *      tenant context. DB-scoped operations read RequestContext.getTenantId(),
 *      which is only set from verified identity (see request-context.ts).
 *
 * This module is pure and framework-free so it is unit-testable in
 * isolation and reusable by the guard pipeline, the @CurrentTenant decorator,
 * and the regional controller.
 */

import { AuthenticatedUser } from '../types/auth.types';

/** Outcome of resolving the effective tenant for a request. */
export interface TenantResolution {
  /** The tenant that DB-scoped operations must use, or undefined if none. */
  tenantId: string | undefined;
  /** True when the untrusted header was present and verified to match. */
  hintConsistent: boolean;
  /**
   * True when an authenticated caller presented a hint that DISAGREES with
   * the signed claim. Callers MUST reject such requests (403) — this is the
   * SEC-1 spoofing signature.
   */
  hintConflict: boolean;
}

/**
 * Resolves the effective tenant for a request.
 *
 * @param user - The authenticated caller (from the verified token), or null.
 * @param headerHint - The raw `x-tenant-id` header value, or undefined.
 * @returns A TenantResolution describing authority, consistency, and conflict.
 */
export function resolveTenant(
  user: AuthenticatedUser | null,
  headerHint?: string,
): TenantResolution {
  // Normalize the hint for comparison only; we never TRUST it.
  const hint = headerHint?.trim() || undefined;

  // No authenticated user: the hint has no authority. There is no verified
  // tenant to act for, so DB-scoped context is empty. hintConflict is false
  // because an unauthenticated hint cannot "conflict" with anything verified.
  if (!user) {
    return { tenantId: undefined, hintConsistent: !!hint, hintConflict: false };
  }

  const authoritativeTenantId = user.tenantId;

  // No hint presented: use the verified token claim. This is the normal,
  // fully-trusted path.
  if (!hint) {
    return {
      tenantId: authoritativeTenantId,
      hintConsistent: false,
      hintConflict: false,
    };
  }

  // Hint present on an authenticated request: it must EQUAL the claim.
  const consistent = hint === authoritativeTenantId;
  return {
    // Always act for the verified token tenant — never the hint.
    tenantId: authoritativeTenantId,
    hintConsistent: consistent,
    hintConflict: !consistent,
  };
}
