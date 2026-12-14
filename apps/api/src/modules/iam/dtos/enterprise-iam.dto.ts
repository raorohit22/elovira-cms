/**
 * @fileoverview Validated DTOs for Dynamic Enterprise IAM Administration APIs
 * @module modules/iam/dtos/enterprise-iam.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AbacConditionExpr, DataScope, PolicyEffect } from '../types/authorization.types';

export class CloneRoleDto {
  @ApiProperty({ example: 'Senior Cardiologist' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '/doctor-dashboard' })
  @IsOptional()
  @IsString()
  landingRoute?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  cloneInheritance?: boolean;
}

export class ToggleRoleStatusDto {
  @ApiProperty()
  @IsBoolean()
  isActive: boolean;
}

export class RoleInheritanceItemDto {
  @ApiProperty({ example: 'role_doctor' })
  @IsString()
  parentRoleId: string;

  @ApiPropertyOptional({ enum: ['ALL', 'SELECTED'], default: 'ALL' })
  @IsOptional()
  @IsEnum(['ALL', 'SELECTED'])
  inheritMode?: 'ALL' | 'SELECTED';

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includedPermissions?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedPermissions?: string[];
}

export class ConfigureRoleInheritanceDto {
  @ApiProperty({ type: [RoleInheritanceItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoleInheritanceItemDto)
  parents: RoleInheritanceItemDto[];
}

export class UpdateRoleScopesDto {
  @ApiProperty({ description: 'Map of permission key to DataScope enum' })
  @IsObject()
  scopes: Record<string, DataScope>;
}

export class ScopedAssignmentItemDto {
  @ApiProperty({ example: 'role_doctor' })
  @IsString()
  roleId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departmentId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  validFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  validUntil?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class SetUserAssignmentsDto {
  @ApiProperty({ type: [ScopedAssignmentItemDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ScopedAssignmentItemDto)
  assignments: ScopedAssignmentItemDto[];
}

export class CreatePermissionOverrideDto {
  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty({ example: 'billing.invoice.refund' })
  @IsString()
  permission: string;

  @ApiProperty({ enum: ['ALLOW', 'DENY'] })
  @IsEnum(['ALLOW', 'DENY'])
  effect: PolicyEffect;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dataScope?: DataScope;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departmentId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  validUntil?: string | null;

  @ApiProperty({ example: 'Approved cross-coverage billing exception' })
  @IsString()
  @MinLength(5)
  reason: string;
}

export class CreateDelegationDto {
  @ApiProperty()
  @IsString()
  delegateeUserId: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  permissions: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string | null;

  @ApiProperty({ example: '2026-12-31T23:59:59.000Z' })
  @IsString()
  validUntil: string;

  @ApiProperty({ example: 'Leave coverage for downtown OPD appointments' })
  @IsString()
  @MinLength(5)
  reason: string;
}

export class UpsertRelationshipDto {
  @ApiProperty({ enum: ['USER', 'PRACTITIONER', 'DEPARTMENT'] })
  @IsEnum(['USER', 'PRACTITIONER', 'DEPARTMENT'])
  subjectType: 'USER' | 'PRACTITIONER' | 'DEPARTMENT';

  @ApiProperty()
  @IsString()
  subjectId: string;

  @ApiProperty({ example: 'PRIMARY_DOCTOR' })
  @IsString()
  relation: string;

  @ApiProperty({ example: 'PATIENT' })
  @IsString()
  resourceType: string;

  @ApiProperty()
  @IsString()
  resourceId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  validUntil?: string;
}

export class UpsertAbacPolicyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ['ALLOW', 'DENY'] })
  @IsEnum(['ALLOW', 'DENY'])
  effect: PolicyEffect;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  permissions: string[];

  @ApiProperty()
  @IsObject()
  conditionExpr: AbacConditionExpr;

  @ApiPropertyOptional({ default: 100 })
  @IsOptional()
  @IsInt()
  priority?: number;
}

export class SimulateAccessDto {
  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty()
  @IsString()
  permission: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  patientId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceOwnerUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  employmentStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(23)
  simulateUtcHour?: number;
}

export class ActivateBreakGlassDto {
  @ApiProperty()
  @IsString()
  patientId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiProperty({ example: 'ACUTE_TRAUMA' })
  @IsString()
  emergencyCategory: string;

  @ApiProperty({ example: 'Unconscious patient presenting in urgent triage bay' })
  @IsString()
  @MinLength(15)
  reason: string;

  @ApiPropertyOptional({ default: 30, minimum: 5, maximum: 120 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  durationMinutes?: number;
}

export class ReviewBreakGlassDto {
  @ApiProperty({ enum: ['APPROVED', 'FLAGGED'] })
  @IsEnum(['APPROVED', 'FLAGGED'])
  reviewStatus: 'APPROVED' | 'FLAGGED';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewNotes?: string;
}
