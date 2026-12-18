/**
 * @fileoverview Centralized IAM Security Guardrail Helpers
 * @module modules/iam/services/iam-security.helpers
 * @description
 * Enforces anti-escalation checks during role provisioning, role assignment,
 * and self-service profile updates so callers cannot forge privileges.
 */

import { ForbiddenException } from '@nestjs/common';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { matchesPermissionPattern } from '../../../common/utils/permission-matcher';

const RESERVED_PROFILE_META_KEYS = new Set([
  'issuperadmin',
  'superadmin',
  'roles',
  'roleids',
  'permissions',
  'isactive',
  'status',
  'tenantid',
  'activetenantid',
  'patientid',
  'bypassrls',
  'pinhash',
  'fastlock',
  'fastlockpin',
  'previouspinhashes',
  '__proto__',
  'constructor',
  'prototype',
]);

/**
 * Strips prototype-pollution vectors and rejects privileged identity/RBAC keys
 * submitted to self-service profile mutation endpoints (`PATCH /iam/me`).
 */
export function sanitizeSelfProfileMetadata(
  raw?: Record<string, unknown>,
): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (RESERVED_PROFILE_META_KEYS.has(key.toLowerCase())) {
      throw new ForbiddenException(
        `Access denied: metadata key '${key}' is security-controlled and cannot be modified via self-service`,
      );
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      sanitized[key] = sanitizeSelfProfileMetadata(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Prevents privilege escalation by verifying that non-SuperAdmin actors
 * cannot grant wildcard `*`, platform `tenancy:*`/`platform.*` tokens,
 * or any permission outside their own effective authorization scope.
 */
export function assertCallerCanAssignPermissions(
  actor: AuthenticatedUser | undefined,
  requestedPermissions: readonly string[],
): void {
  if (!actor || actor.isSuperAdmin) {
    return;
  }

  const callerPerms = actor.permissions || [];
  for (const perm of requestedPermissions) {
    if (!perm) continue;
    const normalized = perm.trim().toLowerCase();
    if (
      normalized === '*'
      || normalized.startsWith('tenancy:')
      || normalized.startsWith('tenancy.')
      || normalized.startsWith('platform:')
      || normalized.startsWith('platform.')
    ) {
      throw new ForbiddenException(
        `Access denied: permission '${perm}' is restricted to platform SuperAdmin`,
      );
    }

    if (!matchesPermissionPattern(callerPerms, perm)) {
      throw new ForbiddenException(
        `Access denied: cannot grant permission '${perm}' that exceeds your own effective privileges`,
      );
    }
  }
}
