/**
 * @fileoverview Role-Based Access Control (RBAC) Guard
 * @description
 * Evaluates required permission tokens against the authenticated user's active tenant permissions.
 */

import {
  Injectable,
  Inject,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './require-permissions.decorator';
import { AuthenticatedUserContext } from './current-user.decorator';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUserContext | undefined;

    if (!user) {
      throw new ForbiddenException('Access denied: unauthenticated user context.');
    }

    const userPermissions = user.permissions || [];
    const userRoles = user.roles || [];

    // System SuperAdmin or wildcard permission bypasses fine-grained checks
    if (userRoles.includes('SuperAdmin') || userPermissions.includes('*')) {
      return true;
    }

    const hasAllRequired = requiredPermissions.every((perm) => userPermissions.includes(perm));

    if (!hasAllRequired) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: [${requiredPermissions.join(', ')}]`,
      );
    }

    return true;
  }
}
