/**
 * @fileoverview AllowWhenLocked Decorator
 * @module common/decorators/allow-when-locked
 * @description
 * Marks authenticated endpoints that remain accessible while a user's Fast Lock
 * session state is active (for example `/iam/fast-lock/status`, `/verify`, `/recovery`,
 * `/lock`, and `/iam/logout`). All other authenticated routes fail closed with HTTP 423.
 */

import { CustomDecorator, SetMetadata } from '@nestjs/common';

export const ALLOW_WHEN_LOCKED_KEY = 'allowWhenLocked';

export const AllowWhenLocked = (): CustomDecorator<string> =>
  SetMetadata(ALLOW_WHEN_LOCKED_KEY, true);
