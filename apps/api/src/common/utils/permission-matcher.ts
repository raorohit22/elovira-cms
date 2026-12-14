/**
 * @fileoverview Centralized Hierarchical Permission Matcher Utility
 * @module common/utils/permission-matcher
 * @description
 * Single authoritative RBAC permission evaluation helper shared across guards and policy engines.
 * Supports both colon-delimited (`clinic:patients:*`) and dot-delimited (`patients.patient.*`)
 * wildcard matching strictly along segment boundaries plus legacy/canonical alias normalization.
 */

import { expandPermissionTokenAliases } from './permission-aliases';

function matchesSingleToken(
  granted: ReadonlySet<string>,
  token: string,
): boolean {
  if (granted.has(token)) {
    return true;
  }

  for (const delimiter of [':', '.'] as const) {
    if (!token.includes(delimiter)) continue;
    const segments = token.split(delimiter);
    for (let i = segments.length - 1; i >= 1; i -= 1) {
      const wildcard = `${segments.slice(0, i).join(delimiter)}${delimiter}*`;
      if (granted.has(wildcard)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Evaluates whether granted permission tokens satisfy a required permission string.
 */
export function matchesPermissionPattern(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermission: string,
): boolean {
  if (!requiredPermission) {
    return false;
  }

  const rawGranted =
    grantedPermissions instanceof Set ? grantedPermissions : new Set(grantedPermissions);
  if (rawGranted.has('*')) {
    return true;
  }

  const expandedGranted = new Set<string>();
  for (const grant of rawGranted) {
    for (const alias of expandPermissionTokenAliases(grant)) {
      expandedGranted.add(alias);
    }
  }

  const requiredCandidates = expandPermissionTokenAliases(requiredPermission);
  return requiredCandidates.some((candidate) => matchesSingleToken(expandedGranted, candidate));
}

/**
 * Checks whether an explicit DENY rule blocks a target permission (ignoring `*`).
 */
export function isExplicitlyDenied(
  deniedPermissions: Iterable<string> | ReadonlySet<string> | undefined,
  requiredPermission: string,
): boolean {
  if (!deniedPermissions || !requiredPermission) {
    return false;
  }
  const deniedSet =
    deniedPermissions instanceof Set ? deniedPermissions : new Set(deniedPermissions);
  if (deniedSet.size === 0) {
    return false;
  }
  return matchesPermissionPattern(deniedSet, requiredPermission);
}

/**
 * Checks whether ALL required permissions are satisfied and not explicitly denied.
 */
export function hasAllPermissions(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermissions: readonly string[],
  deniedPermissions?: Iterable<string> | ReadonlySet<string>,
): boolean {
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return false;
  }
  const grantedSet =
    grantedPermissions instanceof Set
      ? grantedPermissions
      : new Set(grantedPermissions);
  const deniedSet =
    deniedPermissions instanceof Set
      ? deniedPermissions
      : deniedPermissions
        ? new Set(deniedPermissions)
        : undefined;

  return requiredPermissions.every(
    (req) => !isExplicitlyDenied(deniedSet, req) && matchesPermissionPattern(grantedSet, req),
  );
}

/**
 * Checks whether AT LEAST ONE candidate permission is satisfied and not explicitly denied.
 */
export function hasAnyPermission(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  candidatePermissions: readonly string[],
  deniedPermissions?: Iterable<string> | ReadonlySet<string>,
): boolean {
  if (!candidatePermissions || candidatePermissions.length === 0) {
    return false;
  }
  const grantedSet =
    grantedPermissions instanceof Set
      ? grantedPermissions
      : new Set(grantedPermissions);
  const deniedSet =
    deniedPermissions instanceof Set
      ? deniedPermissions
      : deniedPermissions
        ? new Set(deniedPermissions)
        : undefined;

  return candidatePermissions.some(
    (candidate) =>
      !isExplicitlyDenied(deniedSet, candidate)
      && matchesPermissionPattern(grantedSet, candidate),
  );
}
