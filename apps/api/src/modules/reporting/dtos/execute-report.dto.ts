import { IsArray, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExecuteReportDto {
  @ApiProperty({
    description: 'Raw dataset records to evaluate and aggregate against the report definition',
    example: [
      { region: 'North', amount: 1500 },
      { region: 'North', amount: 2500 },
      { region: 'South', amount: 3000 },
    ],
  })
  @IsArray()
  @IsNotEmpty()
  @IsObject({ each: true })
  dataset!: Record<string, unknown>[];
}
