/**
 * @fileoverview Centralized Hierarchical Permission Matcher Utility
 * @module common/utils/permission-matcher
 * @description
 * Single authoritative RBAC permission evaluation helper shared across guards and policy engines.
 * Enforces colon-delimited namespace wildcard boundaries so granting `clinic:patients:*`
 * satisfies `clinic:patients:read` without accidentally matching `clinic:patients-archive:read`.
 */

/**
 * Evaluates whether a set of granted permission tokens satisfies a required permission string.
 *
 * @param grantedPermissions - Granted exact or wildcard permission tokens.
 * @param requiredPermission - Target permission string to check (e.g. `clinic:patients:read`).
 * @returns True if an explicit match or valid hierarchical wildcard grants access.
 */
export function matchesPermissionPattern(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermission: string,
): boolean {
  if (!requiredPermission) {
    return false;
  }

  const granted =
    grantedPermissions instanceof Set
      ? grantedPermissions
      : new Set(grantedPermissions);

  // Platform wildcard grants unrestricted access
  if (granted.has('*')) {
    return true;
  }

  if (granted.has(requiredPermission)) {
    return true;
  }

  // Evaluate hierarchical colon-delimited wildcards from most specific to domain root
  const segments = requiredPermission.split(':');
  for (let i = segments.length - 1; i >= 1; i -= 1) {
    const wildcard = `${segments.slice(0, i).join(':')}:*`;
    if (granted.has(wildcard)) {
      return true;
    }
  }

  return false;
}

/**
 * Checks whether ALL required permissions are satisfied by the granted permission collection.
 */
export function hasAllPermissions(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermissions: readonly string[],
): boolean {
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return false;
  }
  const grantedSet =
    grantedPermissions instanceof Set
      ? grantedPermissions
      : new Set(grantedPermissions);

  return requiredPermissions.every((req) => matchesPermissionPattern(grantedSet, req));
}

/**
 * Checks whether AT LEAST ONE candidate permission is satisfied by the granted permission collection.
 */
export function hasAnyPermission(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  candidatePermissions: readonly string[],
): boolean {
  if (!candidatePermissions || candidatePermissions.length === 0) {
    return false;
  }
  const grantedSet =
    grantedPermissions instanceof Set
      ? grantedPermissions
      : new Set(grantedPermissions);

  return candidatePermissions.some((candidate) => matchesPermissionPattern(grantedSet, candidate));
}
