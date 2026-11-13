import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class RequestPreparedReportDto {
  @ApiProperty({ example: 'Annual General Ledger Summary', description: 'Name of the heavy report' })
  @IsString()
  @IsNotEmpty()
  reportName!: string;

  @ApiProperty({ example: { fiscalYear: 2026, currency: 'USD', includeAudits: true } })
  @IsOptional()
  @IsObject()
  filters?: Record<string, unknown>;
}
