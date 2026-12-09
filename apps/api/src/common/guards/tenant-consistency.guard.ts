/**
 * @fileoverview Zero-Trust Authoritative Tenant Consistency Guard (SEC-1)
 * @module common/guards/tenant-consistency.guard
 * @description
 * Enforces that tenant context comes strictly from the verified JWT/session claim
 * and rejects any request whose `x-tenant-id` header disagrees with that claim or
 * appears on `@Public()` unauthenticated endpoints.
 */

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { RequestContext } from '../context/request-context';
import { resolveTenant } from '../security/tenant-resolution';
import { AuthenticatedUser } from '../types/auth.types';

@Injectable()
export class TenantConsistencyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  /**
   * Validates tenant consistency across `@Public()` and authenticated endpoints,
   * pinning the verified tenant identifier into `RequestContext`.
   */
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const rawHeader = request.headers?.['x-tenant-id'];
    const headerHint = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const trimmedHint = typeof headerHint === 'string' ? headerHint.trim() : undefined;

    if (isPublic) {
      if (trimmedHint) {
        throw new ForbiddenException('Access denied: x-tenant-id header is forbidden on public routes');
      }
      return true;
    }

    const user: AuthenticatedUser | undefined = request.user || RequestContext.getUser();
    const resolution = resolveTenant(user ?? null, trimmedHint);

    if (resolution.hintConflict) {
      throw new ForbiddenException(
        'Tenant header mismatch: x-tenant-id does not match authenticated tenant claim',
      );
    }

    if (!resolution.tenantId) {
      throw new ForbiddenException('Access denied: missing authoritative tenant context');
    }

    // Re-pin authoritative tenant into ALS so downstream repositories/services
    // never read an untrusted header.
    RequestContext.setTenantId(resolution.tenantId);
    return true;
  }
}
