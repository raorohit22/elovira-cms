/**
 * @fileoverview Validated DTOs for Universal ID Lookup, Command Registry & Personalization
 * @module modules/search/dtos/command-center.dto
 */

import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { GlobalSearchCategory } from '@elovira/contracts';

const NON_ALL_CATEGORIES: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = [
  'patients',
  'appointments',
  'clinical',
  'staff',
  'finance',
  'administration',
  'other',
];

export class UniversalLookupQueryDto {
  @ApiProperty({ description: 'Unique identifier token (e.g., MRN-2026-00105, INV-2026-0001)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(96)
  identifier!: string;
}

export class ExecuteCommandDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  commandId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  confirmed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  context?: Record<string, string>;
}

export class SavedSearchPresetDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  id!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  label!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  queryText!: string;

  @ApiProperty()
  @IsString()
  category!: GlobalSearchCategory;

  @ApiProperty()
  @IsObject()
  filters!: Record<string, string>;

  @ApiProperty()
  @IsString()
  createdAt!: string;
}

export class UpdateCommandPreferencesDto {
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  pinnedCommandIds?: string[];

  @ApiPropertyOptional({ type: [SavedSearchPresetDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SavedSearchPresetDto)
  savedSearches?: SavedSearchPresetDto[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsIn(NON_ALL_CATEGORIES, { each: true })
  preferredCategories?: Array<Exclude<GlobalSearchCategory, 'all'>>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(16)
  shortcutKey?: string;
}
