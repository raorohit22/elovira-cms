/**
 * @fileoverview Validated DTO Contracts for Fast Lock / 6-Digit PIN Endpoints
 * @module modules/iam/dtos/fast-lock.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export const FAST_LOCK_REASONS = [
  'MANUAL',
  'SHORTCUT',
  'INACTIVITY',
  'TAB_HIDDEN',
  'WORKSTATION_SLEEP',
] as const;

export type FastLockReason = (typeof FAST_LOCK_REASONS)[number];

export const FAST_LOCK_TIMEOUT_OPTIONS = [0, 1, 2, 5, 10, 15, 30] as const;

const PIN_REGEX = /^\d{6}$/;
const PIN_MSG = 'Fast Lock PIN must be exactly 6 numeric digits';

export class SetupFastLockDto {
  @ApiProperty({ example: '482910' })
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  pin!: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  confirmPin!: string;

  @ApiProperty({ description: 'Current account password for initial verification' })
  @IsString()
  @MinLength(1)
  currentPassword!: string;

  @ApiPropertyOptional({ enum: FAST_LOCK_TIMEOUT_OPTIONS })
  @IsOptional()
  @IsIn(FAST_LOCK_TIMEOUT_OPTIONS)
  inactivityTimeoutMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  lockOnTabHidden?: boolean;
}

export class LockSessionDto {
  @ApiPropertyOptional({ enum: FAST_LOCK_REASONS, default: 'MANUAL' })
  @IsOptional()
  @IsIn(FAST_LOCK_REASONS)
  reason?: FastLockReason;
}

export class VerifyFastLockPinDto {
  @ApiProperty({ example: '482910' })
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  pin!: string;
}

export class ChangeFastLockPinDto {
  @ApiPropertyOptional({ example: '482910' })
  @IsOptional()
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  currentPin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  currentPassword?: string;

  @ApiProperty({ example: '739104' })
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  newPin!: string;

  @ApiProperty({ example: '739104' })
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  confirmPin!: string;
}

export class DisableFastLockDto {
  @ApiProperty({ description: 'Current account password confirmation' })
  @IsString()
  @MinLength(1)
  currentPassword!: string;
}

export class RecoverFastLockDto {
  @ApiProperty({ description: 'Primary account password to recover and unlock session' })
  @IsString()
  @MinLength(1)
  password!: string;

  @ApiPropertyOptional({ example: '739104' })
  @IsOptional()
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  newPin?: string;

  @ApiPropertyOptional({ example: '739104' })
  @IsOptional()
  @IsString()
  @Matches(PIN_REGEX, { message: PIN_MSG })
  confirmPin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  disablePinAfterUnlock?: boolean;
}

export class UpdateFastLockPreferencesDto {
  @ApiPropertyOptional({ enum: FAST_LOCK_TIMEOUT_OPTIONS })
  @IsOptional()
  @IsIn(FAST_LOCK_TIMEOUT_OPTIONS)
  inactivityTimeoutMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  lockOnTabHidden?: boolean;
}

export class UpdateFastLockPolicyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enforceFastLock?: boolean;

  @ApiPropertyOptional({ enum: FAST_LOCK_TIMEOUT_OPTIONS })
  @IsOptional()
  @IsIn(FAST_LOCK_TIMEOUT_OPTIONS)
  defaultInactivityMinutes?: number;

  @ApiPropertyOptional({ enum: [1, 2, 5, 10, 15, 30] })
  @IsOptional()
  @IsIn([1, 2, 5, 10, 15, 30])
  maxInactivityMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowUserOverride?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  allowDisableAutoLock?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireLockOnTabHidden?: boolean;

  @ApiPropertyOptional({ minimum: 3, maximum: 10 })
  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(10)
  maxPinAttempts?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 60 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  pinLockoutMinutes?: number;
}
