/**
 * @fileoverview Validated DTO for Self-Service User Profile Updates (`PATCH /iam/me`)
 * @module modules/iam/dtos/update-my-profile.dto
 * @description
 * Replaces untyped inline request bodies so NestJS `ValidationPipe` (`whitelist: true`)
 * enforces structural validation before service-level security sanitization.
 */

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

/** Request payload accepted by self-service profile update endpoint. */
export class UpdateMyProfileDto {
  @ApiPropertyOptional({ example: 'Sarah' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Jenkins' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @ApiPropertyOptional({ example: 'Sarah Jenkins' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Non-privileged UI preferences and contact details (security keys are rejected)',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
