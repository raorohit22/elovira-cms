import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReferenceTableDto {
  @ApiProperty({ description: 'Unique uppercase table code identifier', example: 'COUNTRIES' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ description: 'Human-readable name of the reference category', example: 'Standard Country Codes' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ description: 'Detailed context and usage guidance' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'MDM category slug (clinical, medical-catalog, laboratory, services, healthcare)', example: 'clinical' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Lucide icon identifier', example: 'Droplets' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ description: 'Whether entries can form hierarchical parent-child trees', example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isHierarchical?: boolean;

  @ApiPropertyOptional({ description: 'Whether platform-level shared rows are readable across tenants', default: false })
  @IsOptional()
  @IsBoolean()
  isGlobalShared?: boolean;
}
