/**
 * Authentication contracts shared between API and Web.
 *
 * SECURITY INVARIANT (SEC-1 remediation): the `tenantId` in a token payload
 * is the AUTHORITATIVE tenant identity. Clients may send an `x-tenant-id`
 * header as a convenience hint, but the server MUST reject any request where
 * the hint disagrees with the signed token claim. The API enforces this in
 * RequestContextMiddleware; these types make the rule explicit.
 */

import type { TenantId } from '@elovira/shared-types';

/** Claims carried in a signed Elovira access token (JWT). */
export interface AccessTokenClaims {
  /** Subject claim — unique user identifier. */
  sub: string;
  /** Verified user email. */
  email: string;
  /**
   * Authoritative tenant partition. This claim — and only this claim —
   * determines database tenant context.
   */
  tenantId: TenantId;
  /** Assigned role identifiers. */
  roles: string[];
  /** Fine-grained permission identifiers. */
  permissions: string[];
  /** Super-admin flag. */
  isSuperAdmin?: boolean;
  /** Token lifetime. */
  iat: number;
  exp: number;
  /** Opaque token id (RFC 7519 `jti`). */
  jti: string;
}

/** Login request contract (API: POST /api/v1/auth/login). */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Login success contract (API: POST /api/v1/auth/login). */
export interface LoginResponse {
  accessToken: string;
  /** Millisecond lifetime of the access token. */
  tokenTtlMs: number;
}
