/**
 * @fileoverview Default-Deny Protected Route Guard (Authentication, Role & Permission Enforcement)
 * @module components/common/ProtectedRoute
 */

import { type ReactNode, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { hasAllPermissions, hasAnyRole } from '@/lib/permissions';
import { isPublicStandalonePath, isRouteAuthorized } from '@/config/route-permissions';
import { Error403View } from '@/features/errors/components/Error403View';

export interface ProtectedRouteProps {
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
  const isPublic = isPublicStandalonePath(location.pathname);

  useEffect(() => {
    if (!isPublic && !user && !isLoading) {
      void checkAuth();
    }
  }, [isPublic, user, isLoading, checkAuth]);

  useEffect(() => {
    if (!isPublic && !isLoading && !isAuthenticated) {
      const target = `${location.pathname}${location.search}`;
      const redirectParam = target && target !== '/' ? `?redirect=${encodeURIComponent(target)}` : '';
      navigate(`/login-cover${redirectParam}`, { replace: true });
    }
  }, [isPublic, isLoading, isAuthenticated, location.pathname, location.search, navigate]);

  if (isPublic) {
    return <>{children}</>;
  }

  if (isLoading || (isAuthenticated && !user)) {
    return (
      <div className="flex h-screen w-full items-center justify-center" aria-busy="true">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  // Evaluate explicit component-level role overrides if provided
  if (requiredRoles && requiredRoles.length > 0 && !user.isSuperAdmin && !hasAnyRole(requiredRoles, user)) {
    return <Error403View requestedPath={location.pathname} />;
  }

  // Evaluate explicit component-level permissions OR centralized default-deny route policy
  if (requiredPermissions && requiredPermissions.length > 0) {
    if (!user.isSuperAdmin && !hasAllPermissions(requiredPermissions, user)) {
      return <Error403View requestedPath={location.pathname} />;
    }
    return <>{children}</>;
  }

  if (!isRouteAuthorized(location.pathname, user)) {
    return <Error403View requestedPath={location.pathname} />;
  }

  return <>{children}</>;
}
