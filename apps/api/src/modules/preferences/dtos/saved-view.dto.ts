/**
 * @fileoverview Validated DTOs for Saved Table Views & Filter Presets API (`/preferences/views`)
 * @module modules/preferences/dtos/saved-view.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { SavedViewKind, SavedViewScope, TableViewState } from '@elovira/contracts';
import { IsBoolean, IsIn, IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class ListSavedViewsQueryDto {
  @ApiPropertyOptional({ example: 'clinic.patients' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  moduleKey?: string;

  @ApiPropertyOptional({ enum: ['table', 'filter'] })
  @IsOptional()
  @IsIn(['table', 'filter'])
  kind?: SavedViewKind;
}

export class CreateSavedViewDto {
  @ApiProperty({ example: 'clinic.patients' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  moduleKey!: string;

  @ApiPropertyOptional({ enum: ['table', 'filter'], default: 'table' })
  @IsOptional()
  @IsIn(['table', 'filter'])
  kind?: SavedViewKind;

  @ApiPropertyOptional({ enum: ['personal', 'organization'], default: 'personal' })
  @IsOptional()
  @IsIn(['personal', 'organization'])
  scope?: SavedViewScope;

  @ApiProperty({ example: 'Active OPD Patients' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiProperty({ description: 'Serialized column layout, widths, sorting, and filter state' })
  @IsObject()
  state!: TableViewState;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UpdateSavedViewDto {
  @ApiPropertyOptional({ example: 'Active OPD Patients' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ enum: ['personal', 'organization'] })
  @IsOptional()
  @IsIn(['personal', 'organization'])
  scope?: SavedViewScope;

  @ApiPropertyOptional({ description: 'Updated column layout, widths, sorting, and filter state' })
  @IsOptional()
  @IsObject()
  state?: TableViewState;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
