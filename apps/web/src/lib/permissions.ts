/**
 * @fileoverview Centralized Frontend Permission Resolution & Role Utilities
 * @module lib/permissions
 * @description
 * Authoritative client-side RBAC evaluation matching backend `permission-matcher.ts`.
 * Provides exact + colon-delimited hierarchical wildcard matching (`*`, `clinic:*`,
 * `clinic:patients:*`), strict namespace boundary enforcement, and permission helpers.
 *
 * NOTE: Frontend permission resolution controls UX visibility only;
 * backend guards remain the mandatory security enforcement boundary.
 */

import { useAuthStore, type AuthUser } from '@/store/auth';

export interface PermissionSubject {
  id?: string;
  roles?: readonly string[];
  permissions?: readonly string[];
  isSuperAdmin?: boolean;
}

export const OFFICIAL_ROLE_LANDING_ROUTES: Readonly<Record<string, string>> = {
  role_superadmin: '/',
  role_org_admin: '/',
  role_doctor: '/doctor-dashboard',
  role_nurse: '/nurse-dashboard',
  role_receptionist: '/receptionist-dashboard',
  role_pharmacist: '/pharmacist-dashboard',
  role_lab_tech: '/clinical/lab-tests',
  role_patient: '/patient-dashboard',
  role_member: '/',
};

function resolveSubject(user?: PermissionSubject | null): PermissionSubject | null {
  if (user !== undefined) {
    return user;
  }
  return useAuthStore.getState().user;
}

/**
 * Matches a single permission requirement against granted permissions, supporting `*`
 * and colon-delimited hierarchical wildcards (`clinic:*`, `clinic:patients:*`)
 * without crossing segment boundaries (so `clinic:patients:*` rejects `clinic:patients-archive:read`).
 */
export function matchesPermissionPattern(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermission: string,
): boolean {
  if (!requiredPermission) {
    return false;
  }

  const granted =
    grantedPermissions instanceof Set ? grantedPermissions : new Set(grantedPermissions);

  if (granted.has('*')) {
    return true;
  }

  if (granted.has(requiredPermission)) {
    return true;
  }

  const parts = requiredPermission.split(':');
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    const wildcard = `${parts.slice(0, i).join(':')}:*`;
    if (granted.has(wildcard)) {
      return true;
    }
  }

  return false;
}

/**
 * Checks whether the current or provided user possesses a single permission.
 */
export function hasPermission(
  permission: string,
  user?: PermissionSubject | null,
): boolean {
  const subject = resolveSubject(user);
  if (!subject) {
    return false;
  }
  if (subject.isSuperAdmin) {
    return true;
  }
  return matchesPermissionPattern(subject.permissions || [], permission);
}

/**
 * Checks whether the current or provided user satisfies AT LEAST ONE listed permission.
 */
export function hasAnyPermission(
  permissions: readonly string[],
  user?: PermissionSubject | null,
): boolean {
  if (!permissions || permissions.length === 0) {
    return false;
  }
  const subject = resolveSubject(user);
  if (!subject) {
    return false;
  }
  if (subject.isSuperAdmin) {
    return true;
  }
  const grantedSet = new Set(subject.permissions || []);
  return permissions.some((perm) => matchesPermissionPattern(grantedSet, perm));
}

/**
 * Checks whether the current or provided user satisfies EVERY listed permission.
 */
export function hasAllPermissions(
  permissions: readonly string[],
  user?: PermissionSubject | null,
): boolean {
  if (!permissions || permissions.length === 0) {
    return false;
  }
  const subject = resolveSubject(user);
  if (!subject) {
    return false;
  }
  if (subject.isSuperAdmin) {
    return true;
  }
  const grantedSet = new Set(subject.permissions || []);
  return permissions.every((perm) => matchesPermissionPattern(grantedSet, perm));
}

/**
 * Checks whether the current or provided user holds a given role identifier.
 */
export function hasRole(role: string, user?: PermissionSubject | null): boolean {
  const subject = resolveSubject(user);
  if (!subject || !role) {
    return false;
  }
  return (subject.roles || []).includes(role);
}

/**
 * Checks whether the current or provided user holds ANY of the given role identifiers.
 */
export function hasAnyRole(roles: readonly string[], user?: PermissionSubject | null): boolean {
  if (!roles || roles.length === 0) {
    return false;
  }
  const subject = resolveSubject(user);
  if (!subject) {
    return false;
  }
  const userRoles = subject.roles || [];
  return roles.some((role) => userRoles.includes(role));
}

/**
 * Typed convenience overload allowing `AuthUser` without optional narrowing friction.
 */
export function getEffectivePermissions(user: AuthUser | null | undefined): readonly string[] {
  if (!user) return [];
  if (user.isSuperAdmin && !user.permissions.includes('*')) {
    return ['*', ...user.permissions];
  }
  return user.permissions;
}
