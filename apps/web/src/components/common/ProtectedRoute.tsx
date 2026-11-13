/**
 * @fileoverview Protected Route Guard
 * @module components/common/ProtectedRoute
 * @description
 * HOC-style wrapper that checks authentication state before rendering children.
 * Redirects unauthenticated users to the login page. Shows a loading spinner
 * while the auth check is in progress.
 */

import { type ReactNode, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '@/store/auth';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  /** Content to render when authenticated */
  children: ReactNode;
  /** Optional required roles — user must have at least one */
  requiredRoles?: string[];
}

/**
 * Checks auth state on mount and redirects to /login if unauthenticated.
 * Optionally enforces role-based access when requiredRoles is provided.
 */
export function ProtectedRoute({
  children,
  requiredRoles,
}: ProtectedRouteProps) {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, checkAuth } = useAuthStore();

  // Re-validate the session token on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Redirect to login when auth check completes and user is not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: '/login' as string });
    }
  }, [isLoading, isAuthenticated, navigate]);

  // Show spinner while checking auth
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not authenticated — will redirect via the effect above
  if (!isAuthenticated) {
    return null;
  }

  // Role check — if roles are required and user doesn't have any of them
  if (requiredRoles && requiredRoles.length > 0 && user) {
    const hasRole = requiredRoles.some((role) => user.roles.includes(role));
    if (!hasRole) {
      return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-2">
          <h2 className="text-xl font-semibold text-destructive">
            Access Denied
          </h2>
          <p className="text-muted-foreground">
            You do not have permission to view this page.
          </p>
        </div>
      );
    }
  }

  return <>{children}</>;
}
