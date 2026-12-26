/**
 * @fileoverview Centralized Route Authorization & Default-Deny Policy Resolver
 * @module config/route-permissions
 */

import type { AuthUser } from '@/store/auth';
import {
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  OFFICIAL_ROLE_LANDING_ROUTES,
  type PermissionSubject,
} from '@/lib/permissions';
import { isDashboardViewAuthorizedClient } from '@/features/dashboard-command/constants/dashboard-catalog';
import { MODULE_MAP } from './module-registry';
import { resolveCanonicalPolicyTarget, resolveModuleRootId } from './module-routes';
import {
  PUBLIC_ROUTE_PREFIXES,
  ROUTE_POLICY_RULES,
  type RoutePolicyRule,
} from './route-policies';

export const DEFAULT_DENY_POLICY: RoutePolicyRule = {
  pattern: '*',
  match: 'prefix',
  access: 'permissions',
  requiredPermissions: ['*'],
};

const SORTED_EXACT_RULES = new Map<string, RoutePolicyRule>(
  ROUTE_POLICY_RULES.filter((r) => r.match === 'exact').map((r) => [r.pattern, r]),
);

const SORTED_PREFIX_RULES = ROUTE_POLICY_RULES
  .filter((r) => r.match === 'prefix')
  .sort((a, b) => b.pattern.length - a.pattern.length);

function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.split('?')[0].split('#')[0];
  return cleaned.length > 1 && cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
}

/**
 * Checks whether a pathname is an intentionally public standalone route (auth, kiosk, error screens).
 */
export function isPublicStandalonePath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return PUBLIC_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/**
 * Resolves the authoritative authorization policy for a pathname.
 * Unmapped routes fail closed (`DEFAULT_DENY_POLICY`).
 */
export function resolveRoutePolicy(pathname: string): RoutePolicyRule {
  const path = normalizePathname(pathname);

  // Module root paths (`/registrations`, `/opd`, etc.) allow any authorized member of that module before redirecting
  const rootModuleId = resolveModuleRootId(path);
  if (rootModuleId) {
    const mod = MODULE_MAP.get(rootModuleId);
    if (mod) {
      return {
        pattern: path,
        match: 'exact',
        access: 'permissions',
        requiredPermissions: mod.requiredPermissions,
        permissionMode: mod.permissionMode ?? 'any',
      };
    }
  }

  const effectivePath = resolveCanonicalPolicyTarget(path) ?? path;

  if (isPublicStandalonePath(path) || isPublicStandalonePath(effectivePath)) {
    return { pattern: path, match: 'prefix', access: 'public' };
  }

  const exact = SORTED_EXACT_RULES.get(effectivePath);
  if (exact) {
    return exact;
  }

  // Handle suffix settings paths cleanly (`/*-settings`) after explicit role settings checks
  const matchedPrefix = SORTED_PREFIX_RULES.find((rule) => {
    if (rule.pattern === '-settings') {
      return effectivePath.endsWith('-settings');
    }
    if (rule.pattern.endsWith('/') || rule.pattern.endsWith('-')) {
      return effectivePath.startsWith(rule.pattern);
    }
    return (
      effectivePath === rule.pattern ||
      effectivePath.startsWith(`${rule.pattern}/`) ||
      effectivePath.startsWith(`${rule.pattern}-`)
    );
  });

  return matchedPrefix ?? DEFAULT_DENY_POLICY;
}

/**
 * Compatibility helper returning required permissions array if policy requires permissions.
 */
export function getRequiredPermissionsForPath(pathname: string): string[] | undefined {
  const policy = resolveRoutePolicy(pathname);
  if (policy.access === 'public' || policy.access === 'authenticated') {
    return undefined;
  }
  return policy.requiredPermissions ? [...policy.requiredPermissions] : ['*'];
}

function extractDashboardViewParam(rawUrl: string): string | null {
  const qIndex = rawUrl.indexOf('?');
  if (qIndex === -1) return null;
  const search = rawUrl.slice(qIndex + 1).split('#')[0];
  return new URLSearchParams(search).get('view');
}

/**
 * Evaluates whether a user is authorized to access a target route path.
 */
export function isRouteAuthorized(
  pathname: string,
  user: PermissionSubject | null | undefined,
): boolean {
  const policy = resolveRoutePolicy(pathname);

  if (policy.access === 'public') {
    return true;
  }

  if (!user) {
    return false;
  }

  if (user.isSuperAdmin) {
    return true;
  }

  const normalized = normalizePathname(pathname);
  if (normalized === '/') {
    const requestedView = extractDashboardViewParam(pathname);
    if (requestedView && !isDashboardViewAuthorizedClient(requestedView, user)) {
      return false;
    }
  }

  if (policy.access === 'authenticated') {
    return true;
  }

  if (policy.requiredRoles && policy.requiredRoles.length > 0 && !hasAnyRole(policy.requiredRoles, user)) {
    return false;
  }

  const perms = policy.requiredPermissions;
  if (!perms || perms.length === 0) {
    return false;
  }

  return policy.permissionMode === 'any'
    ? hasAnyPermission(perms, user)
    : hasAllPermissions(perms, user);
}

/**
 * Resolves the canonical landing route for a signed-in user while guaranteeing the destination is accessible.
 */
export function resolveDefaultLandingRoute(user: AuthUser | PermissionSubject | null): string {
  if (!user) {
    return '/login-cover';
  }
  if (user.isSuperAdmin) {
    return '/';
  }
  if (user.landingRoute && user.landingRoute !== '/' && isRouteAuthorized(user.landingRoute, user)) {
    return user.landingRoute;
  }

  const roles = user.roles || [];
  const priorityOrder = [
    'role_superadmin',
    'role_org_admin',
    'role_doctor',
    'role_nurse',
    'role_receptionist',
    'role_pharmacist',
    'role_lab_tech',
    'role_patient',
    'role_member',
  ];

  for (const roleId of priorityOrder) {
    if (roles.includes(roleId)) {
      const candidate = OFFICIAL_ROLE_LANDING_ROUTES[roleId] || '/';
      if (isRouteAuthorized(candidate, user)) {
        return candidate;
      }
    }
  }

  // Fallback across other authorized unified view & role landing routes
  for (const candidate of ['/?view=clinical', '/?view=front-desk', '/?view=pharmacy', '/clinical/lab-tests', '/']) {
    if (isRouteAuthorized(candidate, user)) {
      return candidate;
    }
  }

  return '/profile';
}

export { hasAllPermissions as hasUserPermission } from '@/lib/permissions';
