/**
 * @fileoverview Declarative UI Permission Gate Component
 * @module components/auth/PermissionGate
 * @description
 * Conditionally renders UI actions and widgets only when the authenticated user
 * holds the required permissions or roles. Supports loading states and fallbacks.
 */

import { type ReactNode } from 'react';
import { usePermissions } from '@/hooks/use-permissions';

export interface PermissionGateProps {
  /** Single required permission string (e.g., `clinic:patients:create`). */
  permission?: string;
  /** Multiple permissions evaluated via `mode` (`all` or `any`). */
  permissions?: readonly string[];
  /** Matching mode when `permissions` array is provided (default: `all`). */
  mode?: 'all' | 'any';
  /** Optional role allow-list exception. */
  roles?: readonly string[];
  /** Children rendered when authorized. */
  children: ReactNode;
  /** Rendered when unauthenticated or unauthorized (default: `null`). */
  fallback?: ReactNode;
  /** Rendered while auth session is still resolving (default: `null`). */
  loadingFallback?: ReactNode;
}

export function PermissionGate({
  permission,
  permissions,
  mode = 'all',
  roles,
  children,
  fallback = null,
  loadingFallback = null,
}: PermissionGateProps) {
  const {
    user,
    isAuthenticated,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasAnyRole,
  } = usePermissions();

  if (isLoading && !user) {
    return <>{loadingFallback}</>;
  }

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  if (roles && roles.length > 0 && !user.isSuperAdmin && !hasAnyRole(roles)) {
    return <>{fallback}</>;
  }

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  if (permissions && permissions.length > 0) {
    const allowed =
      mode === 'any' ? hasAnyPermission(permissions) : hasAllPermissions(permissions);
    if (!allowed) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}
