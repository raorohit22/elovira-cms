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
export const ANY_PERMISSIONS_KEY = 'anyPermissions';
export const IS_SELF_SERVICE_KEY = 'isSelfService';

/**
 * Attaches required permission strings (AND-evaluated) to route metadata for RBAC enforcement.
 *
 * @param permissions - List of permission strings (e.g., 'iam:read', 'orders:create').
 */
export const RequirePermissions = (...permissions: string[]): CustomDecorator<string> =>
  SetMetadata(PERMISSIONS_KEY, permissions);

/**
 * Requires AT LEAST ONE of the candidate permissions to be satisfied (useful for staff vs `own:*` endpoints).
 * Service handlers MUST enforce record ownership when only an `own:*` scope matches.
 */
export const RequireAnyPermission = (...permissions: string[]): CustomDecorator<string> =>
  SetMetadata(ANY_PERMISSIONS_KEY, permissions);

/**
 * Marks an authenticated endpoint as user self-service (e.g. `/iam/me`, `/iam/logout`, own inbox).
 * Still requires valid authentication (`DefaultDenyAuthGuard`) and strict user-ID ownership scoping.
 */
export const SelfService = (): CustomDecorator<string> =>
  SetMetadata(IS_SELF_SERVICE_KEY, true);
