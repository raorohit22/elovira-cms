import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsNumber, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReferenceItemDto {
  @ApiProperty({ description: 'Item key code', example: 'US' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Display label for UI dropdowns', example: 'United States' })
  @IsString()
  @IsNotEmpty()
  label!: string;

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

  @ApiPropertyOptional({ description: 'Custom metadata payload associated with this lookup item' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
