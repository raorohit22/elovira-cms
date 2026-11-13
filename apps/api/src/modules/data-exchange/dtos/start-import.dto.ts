import { IsString, IsNotEmpty, IsIn, IsNumber, Min, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DataExchangeFormat } from '../data-exchange.types';

export class StartImportDto {
  @ApiProperty({ description: 'Target entity type destination', example: 'Customer' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'File data format', enum: ['csv', 'json'], example: 'csv' })
  @IsIn(['csv', 'json'])
  format!: DataExchangeFormat;

  @ApiProperty({ description: 'Expected total row count in data feed', example: 500 })
  @IsNumber()
  @Min(1)
  totalRows!: number;

  @ApiPropertyOptional({ description: 'Dry-run validation mode without database writes', example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDryRun?: boolean;
}
