/**
 * @fileoverview Zero-Trust Default-Deny Global Authentication Guard
 * @module common/guards/default-deny-auth.guard
 * @description
 * Implements Architecture Decision Record ADR-001 (Default-Deny Authorization Security).
 * By default, every endpoint in the application fails closed (returns 401 Unauthorized)
 * unless the route handler or its enclosing controller is explicitly annotated with `@Public()`.
 *
 * Prevents accidental data exposure when new developers add controllers without remembering
 * to mount security guards.
 *
 * @enterprise-standard Zero-Trust Architecture & OWASP Top 10 A01:2021-Broken Access Control
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { RequestContext } from '../context/request-context';

@Injectable()
export class DefaultDenyAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Evaluates whether the requested resource permits access.
   *
   * Security Logic:
   * 1. Inspects controller and method metadata for the `@Public()` marker.
   * 2. If marked public, access is granted immediately without credential checks.
   * 3. If NOT marked public, asserts that an authenticated user is attached to request or context.
   * 4. If unauthenticated, raises 401 Unauthorized immediately.
   *
   * @param context - ExecutionContext providing access to current HTTP request.
   * @returns True if request is authorized to proceed.
   * @throws UnauthorizedException if route is private and caller is unauthenticated.
   */
  canActivate(context: ExecutionContext): boolean {
    // 1. Check for @Public() bypass decorator
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // 2. Resolve authenticated user from Express request or RequestContext
    const request = context.switchToHttp().getRequest();
    const user = request.user || RequestContext.getUser();

    // 3. Default-Deny: Fail closed if no authenticated session exists
    if (!user) {
      throw new UnauthorizedException('Authentication required to access this resource');
    }

    return true;
  }
}
