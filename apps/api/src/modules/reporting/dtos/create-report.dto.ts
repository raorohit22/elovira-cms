import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { AggregateFunction } from '../reporting.types';

export class ReportMetricDto {
  @ApiProperty({ description: 'Data field name to aggregate', example: 'amount' })
  @IsString()
  @IsNotEmpty()
  field!: string;

  @ApiProperty({ description: 'Aggregation operation function', enum: ['count', 'sum', 'avg', 'min', 'max'], example: 'sum' })
  @IsIn(['count', 'sum', 'avg', 'min', 'max'])
  fn!: AggregateFunction;

  @ApiProperty({ description: 'Column alias for result sets', example: 'totalRevenue' })
  @IsString()
  @IsNotEmpty()
  alias!: string;
}

export class CreateReportDto {
  @ApiProperty({ description: 'Analytical report title', example: 'Monthly Revenue by Region' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Target entity classification', example: 'Invoice' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ description: 'Metrics calculations definitions', type: [ReportMetricDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReportMetricDto)
  metrics!: ReportMetricDto[];

  @ApiPropertyOptional({ description: 'Attributes to group summary rows by', example: ['region', 'status'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  groupBy?: string[];
}
