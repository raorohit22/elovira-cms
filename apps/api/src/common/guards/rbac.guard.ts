/**
 * @fileoverview Role-Based and Permission-Based Access Control Guard
 * @module common/guards/rbac.guard
 * @description
 * Enforces fine-grained permission evaluation on incoming HTTP requests.
 * Evaluates declared `@RequirePermissions('domain:action')` metadata against
 * the caller's authorized permissions collection.
 *
 * Authorization Capabilities:
 * - SuperAdmin wildcard bypass (`*`).
 * - Resource-level wildcard match (e.g., `users:*` satisfies `users:read`, `users:write`).
 * - Exact string match (e.g., `audit:read`).
 * - Fail-closed enforcement: Unmapped non-public routes are denied with 403 Forbidden.
 *
 * @enterprise-standard MNC Access Governance & NIST SP 800-162 ABAC/RBAC Framework
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Evaluates role and permission requirements for the target handler.
   *
   * @param context - ExecutionContext providing access to current HTTP request.
   * @returns True if caller satisfies permission requirements.
   * @throws ForbiddenException if user lacks required permissions.
   */
  canActivate(context: ExecutionContext): boolean {
    // 1. Skip RBAC validation if route is marked @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // 2. Extract required permission strings from decorator metadata
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user || RequestContext.getUser();

    if (!user) {
      throw new ForbiddenException('Access denied: No authenticated user context');
    }

    // 3. SuperAdmin or Wildcard bypass: SuperAdmins have unconditional platform access
    if (user.isSuperAdmin || user.permissions.includes('*')) {
      return true;
    }

    // 4. Default-Deny: If route is not public and has no permissions mapped, fail closed
    if (!requiredPermissions || requiredPermissions.length === 0) {
      throw new ForbiddenException(
        'Access denied: Route is not public and no authorization policy is mapped (Default-Deny)',
      );
    }

    const userPermissions = new Set(user.permissions);

    // 5. Evaluate every required permission against user's granted permissions collection
    const hasAllRequired = requiredPermissions.every((required) =>
      this.matchesPermission(userPermissions, required),
    );

    if (!hasAllRequired) {
      throw new ForbiddenException(
        `Access denied: Missing required permission(s) [${requiredPermissions.join(', ')}]`,
      );
    }

    return true;
  }

  /**
   * Matches an exact permission or hierarchical colon-delimited wildcard
   * (e.g., `clinic:patients:*` or `clinic:*` satisfies `clinic:patients:read`).
   */
  private matchesPermission(userPermissions: Set<string>, required: string): boolean {
    if (userPermissions.has(required)) {
      return true;
    }

    const parts = required.split(':');
    for (let i = parts.length - 1; i >= 1; i -= 1) {
      const wildcard = `${parts.slice(0, i).join(':')}:*`;
      if (userPermissions.has(wildcard)) {
        return true;
      }
    }

    return false;
  }
}
