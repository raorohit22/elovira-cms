/**
 * @fileoverview Validated DTOs for Global Search Command Center & History
 * @module modules/search/dtos/global-search-query.dto
 */

import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  GlobalSearchCategory,
  GlobalSearchEntityType,
  SearchDateRangePreset,
} from '@elovira/contracts';

const CATEGORIES: readonly GlobalSearchCategory[] = [
  'all',
  'patients',
  'appointments',
  'clinical',
  'staff',
  'finance',
  'administration',
  'other',
];

const ENTITY_TYPES: readonly GlobalSearchEntityType[] = [
  'patient', 'appointment', 'queue_token', 'encounter', 'assessment',
  'diagnosis', 'vital', 'allergy', 'referral', 'medical_record',
  'prescription', 'lab_order', 'lab_test', 'radiology_order', 'medicine', 'document',
  'practitioner', 'staff', 'department', 'branch', 'tariff',
  'invoice', 'payment', 'transaction', 'refund', 'insurance_claim', 'expense',
  'supplier', 'purchase_order', 'medical_camp', 'service_package',
  'user', 'role', 'team', 'permission', 'audit_log',
  'notification', 'announcement', 'ticket',
];

const DATE_PRESETS: readonly SearchDateRangePreset[] = ['all', 'today', 'week', 'month'];

function toStringArray(value: unknown): string[] | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const rawList = Array.isArray(value) ? value : [value];
  const cleaned = rawList
    .flatMap((entry) => String(entry).split(','))
    .map((entry) => entry.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned.slice(0, 20) : undefined;
}

function toBooleanFlag(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'true' || normalized === '1') return true;
  if (normalized === 'false' || normalized === '0') return false;
  return undefined;
}

export class GlobalSearchQueryDto {
  @ApiPropertyOptional({ description: 'Free-text or operator search query', example: 'patient:Rahul status:active' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  q?: string;

  @ApiPropertyOptional({ enum: CATEGORIES, default: 'all' })
  @IsOptional()
  @IsIn(CATEGORIES)
  category?: GlobalSearchCategory;

  @ApiPropertyOptional({ isArray: true, enum: ENTITY_TYPES })
  @IsOptional()
  @Transform(({ value }) => toStringArray(value))
  @IsArray()
  @IsIn(ENTITY_TYPES, { each: true })
  entityTypes?: GlobalSearchEntityType[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => toStringArray(value))
  @IsArray()
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  statuses?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  practitionerId?: string;

  @ApiPropertyOptional({ enum: DATE_PRESETS })
  @IsOptional()
  @IsIn(DATE_PRESETS)
  dateRange?: SearchDateRangePreset;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  to?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Transform(({ value }) => toBooleanFlag(value))
  @IsBoolean()
  fuzzy?: boolean;

  @ApiPropertyOptional({ default: 6, minimum: 1, maximum: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limitPerCategory?: number;

  @ApiPropertyOptional({ default: 40, minimum: 1, maximum: 80 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(80)
  limit?: number;
}

export class SaveRecentSearchDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  queryText!: string;

  @ApiPropertyOptional({ enum: CATEGORIES, default: 'all' })
  @IsOptional()
  @IsIn(CATEGORIES)
  category?: GlobalSearchCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  filters?: Record<string, string>;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  resultCount?: number;
}

export class RecordSearchVisitDto {
  @ApiProperty({ enum: ENTITY_TYPES })
  @IsIn(ENTITY_TYPES)
  entityType!: GlobalSearchEntityType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  entityId!: string;

  @ApiProperty({ enum: CATEGORIES.filter((c) => c !== 'all') })
  @IsIn(CATEGORIES.filter((c) => c !== 'all'))
  category!: Exclude<GlobalSearchCategory, 'all'>;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(96)
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  status?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  href!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredPermissions?: string[];
}
