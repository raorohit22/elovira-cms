/**
 * @fileoverview Authentication and Authorization Core Types
 * @module common/types/auth.types
 * @description
 * Shared type definitions for authenticated user identity, tenant boundaries, and permissions.
 */

import type { RoleSummaryDto } from '@elovira/contracts';

/**
 * Standard contract representing an authenticated user session.
 */
export interface AuthenticatedUser {
  /**
   * Unique user identifier with domain prefix (e.g., 'usr_e0a12f').
   */
  id: string;

  /**
   * Verified primary email address.
   */
  email: string;

  /**
   * Tenant partition to which the user belongs.
   */
  tenantId: string;

  /**
   * Array of assigned role identifiers (e.g., ['role_admin', 'role_manager']).
   */
  roles: string[];

  /**
   * Authoritative role presentation metadata (`name`, `code`, `isSystem`) from the `roles` table.
   */
  roleDetails?: RoleSummaryDto[];

  /**
   * Array of granted granular permissions (e.g., ['users:read', 'orders:*']).
   */
  permissions: string[];

  /**
   * Flag indicating whether the user possesses unconditional superadmin privileges.
   */
  isSuperAdmin?: boolean;

  /**
   * Linked patient profile ID when user holds a patient portal account.
   */
  patientId?: string;

  /**
   * Explicitly active clinic branch ID scoped for this request (if selected and authorized).
   */
  branchId?: string;

  /**
   * Authorized clinic branch IDs for the active tenant (`['*']` indicates all branches).
   */
  allowedBranches?: string[];

  /**
   * Authorized HR department IDs for the active tenant (`['*']` indicates all departments).
   */
  allowedDepartments?: string[];

  /**
   * Explicit DENY permissions that always short-circuit role or delegation grants.
   */
  deniedPermissions?: string[];

  /**
   * Real administrator subject ID when executing an audited impersonation session.
   */
  realSub?: string;

  /**
   * Stateful server session ID binding JWTs across refresh rotations and Fast Lock states.
   */
  sid?: string;
}

/**
 * Represents tenant metadata resolved during request context initialization.
 */
export interface TenantContextData {
  tenantId: string;
  subdomain?: string;
  name?: string;
}

/**
 * Catalog entry for a system permission.
 */
export interface PermissionDefinition {
  resource: string;
  action: string;
  description?: string;
}
