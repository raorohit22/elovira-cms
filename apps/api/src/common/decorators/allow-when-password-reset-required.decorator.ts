/**
 * @fileoverview Metadata Decorator Permitting Access During Forced Password Rotation
 * @module common/decorators/allow-when-password-reset-required.decorator
 */

import { SetMetadata } from '@nestjs/common';

export const ALLOW_WHEN_PASSWORD_RESET_KEY = 'allow_when_password_reset_required';

/** Permits self-service password rotation / logout endpoints when `must_change_password` is active. */
export const AllowWhenPasswordResetRequired = () =>
  SetMetadata(ALLOW_WHEN_PASSWORD_RESET_KEY, true);
