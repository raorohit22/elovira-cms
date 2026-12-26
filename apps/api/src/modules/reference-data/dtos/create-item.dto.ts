import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsObject, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReferenceItemDto {
  @ApiProperty({ description: 'Item key code', example: 'O_POS' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Display label for UI dropdowns', example: 'O+' })
  @IsString()
  @IsNotEmpty()
  label!: string;

  @ApiPropertyOptional({ description: 'Optional description or clinical note' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Parent item code for hierarchical reference tables' })
  @IsOptional()
  @IsString()
  parentCode?: string;

  @ApiPropertyOptional({ description: 'Sort display order sequence', example: 10, default: 0 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @ApiPropertyOptional({ description: 'Whether item is active and selectable', example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Lifecycle status', enum: ['Active', 'Inactive', 'Archived'], default: 'Active' })
  @IsOptional()
  @IsIn(['Active', 'Inactive', 'Archived'])
  status?: 'Active' | 'Inactive' | 'Archived';

  @ApiPropertyOptional({ description: 'Whether entry is shared platform-wide from system tenant', default: false })
  @IsOptional()
  @IsBoolean()
  isGlobalShared?: boolean;

  @ApiPropertyOptional({ description: 'Custom metadata payload associated with this lookup item' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
