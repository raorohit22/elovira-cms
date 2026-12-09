/**
 * @fileoverview Protected Route Guard (Authentication, Role & Permission Enforcement)
 * @module components/common/ProtectedRoute
 */

import { type ReactNode, useEffect } from 'react';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '@/store/auth';
import {
  getRequiredPermissionsForPath,
  hasUserPermission,
} from '@/config/route-permissions';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: string[];
  requiredPermissions?: string[];
}

export function ProtectedRoute({
  children,
  requiredRoles,
  requiredPermissions,
}: ProtectedRouteProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading, user, checkAuth } = useAuthStore();

  useEffect(() => {
    if (!user && !isLoading) {
      checkAuth();
    }
  }, [user, isLoading, checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: '/login' as string });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRoles && requiredRoles.length > 0 && user) {
    const hasRole = user.isSuperAdmin || requiredRoles.some((role) => user.roles.includes(role));
    if (!hasRole) {
      return <AccessDeniedBanner />;
    }
  }

  const routePermissions =
    requiredPermissions && requiredPermissions.length > 0
      ? requiredPermissions
      : getRequiredPermissionsForPath(location.pathname);

  if (routePermissions && routePermissions.length > 0 && user && !hasUserPermission(user, routePermissions)) {
    return <AccessDeniedBanner />;
  }

  return <>{children}</>;
}

function AccessDeniedBanner() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-2">
      <h2 className="text-xl font-semibold text-destructive">Access Denied</h2>
      <p className="text-muted-foreground">
        You do not have permission to view this page.
      </p>
    </div>
  );
}
