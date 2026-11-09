/**
 * @fileoverview Redis-Backed Distributed Throttler Guard
 * @description
 * Enforces sliding window rate-limiting per client IP and tenant.
 */

import {
  Injectable,
  Inject,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { RequestContextService } from './request-context.service';

@Injectable()
export class ThrottlerGuard implements CanActivate {
  private readonly windowSeconds = 60;
  private readonly maxRequests = 150;

  constructor(
    @Inject(RedisService) private readonly redisService: RedisService,
    @Inject(RequestContextService) private readonly contextService: RequestContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const clientIp = request.ip || 'anonymous';
    const tenantId = this.contextService.getTenantId() || 'public';
    const key = `ratelimit:${tenantId}:${clientIp}`;

    try {
      const currentVal = await this.redisService.get(key);
      const count = currentVal ? parseInt(currentVal, 10) : 0;

      if (count >= this.maxRequests) {
        throw new HttpException(
          'Too many requests. Please slow down and try again shortly.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      await this.redisService.set(key, String(count + 1), this.windowSeconds);
      return true;
    } catch (err) {
      if (err instanceof HttpException) throw err;
      // Allow through if Redis is temporarily unreachable
      return true;
    }
  }
}
