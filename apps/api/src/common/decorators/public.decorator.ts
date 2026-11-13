/**
 * @fileoverview Public Route Decorator
 * @module common/decorators/public.decorator
 * @description
 * Decorator marking a route handler or controller as publicly accessible,
 * explicitly exempting it from the platform's Default-Deny authentication guard.
 *
 * Usage:
 * ```ts
 * @Public()
 * @Get('liveness')
 * getLiveness() { ... }
 * ```
 */

import { SetMetadata, CustomDecorator } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks target method or class as public, bypassing DefaultDenyAuthGuard.
 */
export const Public = (): CustomDecorator<string> => SetMetadata(IS_PUBLIC_KEY, true);
