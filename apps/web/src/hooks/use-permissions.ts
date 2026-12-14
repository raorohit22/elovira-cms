/**
 * @fileoverview Reactive RBAC Permission & Identity Hooks
 * @module hooks/use-permissions
 */

import { useMemo } from 'react';
import { useAuthStore, type AuthUser } from '@/store/auth';
import {
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  hasPermission,
  hasRole,
  resolveUserLandingRoute,
} from '@/lib/permissions';

/** Returns the active authenticated user record or `null`. */
export function useCurrentUser(): AuthUser | null {
  return useAuthStore((state) => state.user);
}

/** Returns assigned role IDs for the authenticated user. */
export function useCurrentRoles(): readonly string[] {
  return useAuthStore((state) => state.user?.roles ?? []);
}

/**
 * Provides reactive user permissions state and bound RBAC check helpers.
 */
export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const selectedBranchId = useAuthStore((state) => state.selectedBranchId);

  return useMemo(
    () => ({
      user,
      roles: user?.roles ?? ([] as string[]),
      permissions: user?.permissions ?? ([] as string[]),
      deniedPermissions: user?.deniedPermissions ?? ([] as string[]),
      allowedBranches: user?.allowedBranches ?? (['*'] as string[]),
      allowedDepartments: user?.allowedDepartments ?? (['*'] as string[]),
      landingRoute: resolveUserLandingRoute(user),
      selectedBranchId,
      isAuthenticated,
      isLoading,
      can: (permission: string) => hasPermission(permission, user),
      canAny: (permissions: readonly string[]) => hasAnyPermission(permissions, user),
      hasPermission: (permission: string) => hasPermission(permission, user),
      hasAnyPermission: (permissions: readonly string[]) => hasAnyPermission(permissions, user),
      hasAllPermissions: (permissions: readonly string[]) => hasAllPermissions(permissions, user),
      hasRole: (role: string) => hasRole(role, user),
      hasAnyRole: (roles: readonly string[]) => hasAnyRole(roles, user),
    }),
    [user, isAuthenticated, isLoading, selectedBranchId],
  );
}

/** Convenience hook evaluating a single permission reactively. */
export function useHasPermission(permission: string): boolean {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => hasPermission(permission, user), [permission, user]);
}

/** Convenience hook evaluating whether the current user satisfies any candidate permission. */
export function useHasAnyPermission(permissions: readonly string[]): boolean {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => hasAnyPermission(permissions, user), [permissions, user]);
}
