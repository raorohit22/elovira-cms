/**
 * @fileoverview Role-Based and Permission-Based Access Control Guard
 * @module common/guards/rbac.guard
 * @description
 * Enforces fine-grained permission evaluation on incoming HTTP requests using the
 * unified colon-delimited permission matcher. Supports:
 * - `@Public()` bypass
 * - `@SelfService()` authenticated own-account operations
 * - SuperAdmin wildcard (`*`)
 * - `@RequirePermissions(...)` (AND evaluation)
 * - `@RequireAnyPermission(...)` (OR evaluation across staff vs `own:*` scopes)
 * - Fail-closed enforcement on unmapped routes
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import {
  ANY_PERMISSIONS_KEY,
  IS_SELF_SERVICE_KEY,
  PERMISSIONS_KEY,
} from '../decorators/require-permissions.decorator';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';
import { hasAllPermissions, hasAnyPermission } from '../utils/permission-matcher';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Evaluates role, self-service, and permission requirements for the target handler.
   */
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user || RequestContext.getUser();

    if (!user) {
      throw new ForbiddenException('Access denied: No authenticated user context');
    }

    // Authenticated self-service routes (own profile, logout, password change, own inbox)
    const isSelfService = this.reflector.getAllAndOverride<boolean>(IS_SELF_SERVICE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isSelfService) {
      return true;
    }

    const userPermissions = new Set(user.permissions || []);

    // Platform SuperAdmin or unrestricted wildcard bypass
    if (user.isSuperAdmin || userPermissions.has('*')) {
      return true;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const anyPermissions = this.reflector.getAllAndOverride<string[]>(ANY_PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const hasRequiredMeta = Boolean(requiredPermissions && requiredPermissions.length > 0);
    const hasAnyMeta = Boolean(anyPermissions && anyPermissions.length > 0);

    // Default-Deny: unmapped non-public routes fail closed
    if (!hasRequiredMeta && !hasAnyMeta) {
      throw new ForbiddenException(
        'Access denied: Route is not public and no authorization policy is mapped (Default-Deny)',
      );
    }

    const deniedPermissions = new Set(user.deniedPermissions || []);

    if (hasRequiredMeta && !hasAllPermissions(userPermissions, requiredPermissions!, deniedPermissions)) {
      throw new ForbiddenException(
        `Access denied: Missing required permission(s) [${requiredPermissions!.join(', ')}]`,
      );
    }

    if (hasAnyMeta && !hasAnyPermission(userPermissions, anyPermissions!, deniedPermissions)) {
      throw new ForbiddenException(
        `Access denied: Requires any of [${anyPermissions!.join(', ')}]`,
      );
    }

    return true;
  }
}
