/**
 * @fileoverview Require Permissions Decorator
 * @module common/decorators/require-permissions.decorator
 * @description
 * Declares one or more permission strings required to access the target controller or handler.
 * Evaluated by `RbacGuard`.
 *
 * Usage:
 * ```ts
 * @RequirePermissions('users:create', 'users:invite')
 * @Post('users')
 * createUser(...) { ... }
 * ```
 */

import { SetMetadata, CustomDecorator } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Attaches required permission strings to route metadata for RBAC authorization enforcement.
 *
 * @param permissions - List of permission strings (e.g., 'iam:read', 'orders:create').
 */
export const RequirePermissions = (...permissions: string[]): CustomDecorator<string> =>
  SetMetadata(PERMISSIONS_KEY, permissions);
