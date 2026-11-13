/**
 * @fileoverview Current User Parameter Decorator
 * @module common/decorators/current-user.decorator
 * @description
 * Custom parameter decorator for extracting the authenticated user entity (or a specific property)
 * directly from Express request or RequestContext inside NestJS controller handler signatures.
 *
 * Usage:
 * ```ts
 * @Get('profile')
 * getProfile(@CurrentUser() user: AuthenticatedUser) { ... }
 *
 * @Get('email')
 * getEmail(@CurrentUser('email') email: string) { ... }
 * ```
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestContext } from '../context/request-context';
import { AuthenticatedUser } from '../types/auth.types';

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user: AuthenticatedUser | undefined = request.user || RequestContext.getUser();
    if (!user) {
      return null;
    }
    return data ? user[data] : user;
  },
);
