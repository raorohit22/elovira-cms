/**
 * @fileoverview Current Tenant Parameter Decorator
 * @module common/decorators/current-tenant.decorator
 * @description
 * Custom parameter decorator for extracting the active tenant partition identifier
 * from request headers (`x-tenant-id`) or the thread-local RequestContext.
 *
 * Usage:
 * ```ts
 * @Get('settings')
 * getSettings(@CurrentTenant() tenantId: string) { ... }
 * ```
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestContext } from '../context/request-context';

export const CurrentTenant = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.headers['x-tenant-id'] || RequestContext.getTenantId() || 'system';
  },
);
