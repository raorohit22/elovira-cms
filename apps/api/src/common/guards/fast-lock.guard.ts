/**
 * @fileoverview Global Session Fast Lock Enforcement Guard
 * @module common/guards/fast-lock.guard
 * @description
 * Enforces server-side session locking across all protected endpoints right after
 * `DefaultDenyAuthGuard`. Locked sessions fail closed with HTTP 423 (`SESSION_LOCKED`)
 * unless decorated with `@Public()` or `@AllowWhenLocked()`. Revoked or expired
 * sessions fail with HTTP 401 Unauthorized.
 */

import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ALLOW_WHEN_LOCKED_KEY } from '../decorators/allow-when-locked.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';
import { FastLockService } from '../../modules/iam/services/fast-lock.service';

@Injectable()
export class FastLockGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly fastLockService?: FastLockService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.fastLockService) return true;

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const allowWhenLocked = this.reflector.getAllAndOverride<boolean>(ALLOW_WHEN_LOCKED_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (allowWhenLocked) return true;

    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user || RequestContext.getUser();
    if (!user || !user.sid || user.id.startsWith('apikey:')) {
      return true;
    }

    const decision = await this.fastLockService.evaluateSessionAccess(user);
    if (decision.allowed) return true;

    if (decision.reason === 'REVOKED') {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    throw new HttpException(
      {
        statusCode: 423,
        error: 'Locked',
        code: 'SESSION_LOCKED',
        message: 'Session is locked. Unlock with your 6-digit Fast Lock PIN.',
        lockReason: decision.lockReason || 'MANUAL',
      },
      423,
    );
  }
}
