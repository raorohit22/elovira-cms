/**
 * @fileoverview Global Network IP Access, Conditional Policy & Account Restriction Guard
 * @module common/guards/network-access.guard
 * @description
 * Executes on every HTTP request (after DefaultDenyAuthGuard and before FastLock/Rbac)
 * to enforce backend-authoritative IP/CIDR blocks, allowlist-only policies,
 * conditional network/time rules, account suspension, and forced password resets.
 */

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  Injectable,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ALLOW_WHEN_PASSWORD_RESET_KEY } from '../decorators/allow-when-password-reset-required.decorator';
import { ALLOW_WHEN_LOCKED_KEY } from '../decorators/allow-when-locked.decorator';
import { RequestContext } from '../context/request-context';
import { NetworkAccessService } from '../../modules/security-ops/services/network-access.service';

@Injectable()
export class NetworkAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly networkAccessService?: NetworkAccessService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.networkAccessService) return true;

    const req = context.switchToHttp().getRequest<{
      url?: string;
      headers?: Record<string, string | string[] | undefined>;
      user?: {
        id?: string;
        tenantId?: string;
        roles?: string[];
        branchId?: string;
        allowedDepartments?: string[];
      };
    }>();

    const path = req.url || '';
    if (path.startsWith('/health')) {
      return true;
    }

    const user = req.user || RequestContext.getUser();
    const skipPasswordResetCheck = Boolean(
      this.reflector.getAllAndOverride<boolean>(ALLOW_WHEN_PASSWORD_RESET_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ||
        this.reflector.getAllAndOverride<boolean>(ALLOW_WHEN_LOCKED_KEY, [
          context.getHandler(),
          context.getClass(),
        ]),
    );

    const cookieHeader = typeof req.headers?.cookie === 'string' ? req.headers.cookie : '';
    const deviceCookieMatch = cookieHeader.match(/(?:^|;\s*)elovira_device_id=([^;]+)/);
    const deviceId = deviceCookieMatch ? decodeURIComponent(deviceCookieMatch[1]) : undefined;

    const result = await this.networkAccessService.evaluateAccess({
      tenantId: user?.tenantId || RequestContext.getTenantId(),
      clientIp: RequestContext.getClientIp(),
      userId: user?.id,
      roles: user?.roles,
      branchId: user?.branchId || RequestContext.getBranchId(),
      departmentIds: user?.allowedDepartments,
      deviceId,
      skipPasswordResetCheck,
    });

    if (result.allowed) {
      return true;
    }

    if (result.code === 'PASSWORD_RESET_REQUIRED') {
      const httpLockedStatus = 423;
      throw new HttpException(
        {
          statusCode: httpLockedStatus,
          message: result.reason || 'Password reset required before accessing clinical modules',
          error: 'Locked',
          code: 'PASSWORD_RESET_REQUIRED',
        },
        httpLockedStatus,
      );
    }

    throw new ForbiddenException({
      message: result.reason || 'Access denied by organization network security policy',
      code: result.code || 'IP_BLOCKED',
    });
  }
}
