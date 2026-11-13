import { IsString, IsNotEmpty, IsIn, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SeriesResetPolicy } from '../numbering.types';

export class ConfigureSeriesDto {
  @ApiProperty({ description: 'Unique uppercase series identifier key', example: 'INV' })
  @IsString()
  @IsNotEmpty()
  seriesKey!: string;

  @ApiProperty({ description: 'Document code prefix', example: 'INV' })
  @IsString()
  @IsNotEmpty()
  prefix!: string;

  @ApiProperty({
    description: 'Naming series pattern template ({PREFIX}, {YYYY}, {YY}, {MM}, {#####})',
    example: '{PREFIX}-{YYYY}-{#####}',
    default: '{PREFIX}-{YYYY}-{#####}',
  })
  @IsString()
  @IsNotEmpty()
  pattern!: string;

  @ApiPropertyOptional({ description: 'Number of leading zeroes padding', example: 5, default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  padding?: number;

  @ApiPropertyOptional({ description: 'Numerical increment step', example: 1, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  step?: number;

  @ApiPropertyOptional({
    description: 'Automatic rollover reset policy',
    enum: ['never', 'yearly', 'monthly'],
    example: 'yearly',
    default: 'never',
  })
  @IsOptional()
  @IsIn(['never', 'yearly', 'monthly'])
  resetPolicy?: SeriesResetPolicy;
}
