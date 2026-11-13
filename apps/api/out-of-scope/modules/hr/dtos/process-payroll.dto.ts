import { IsString, IsNotEmpty, IsDateString, IsOptional } from 'class-validator';

export class ProcessPayrollDto {
  @IsDateString()
  periodStart: string;

  @IsDateString()
  periodEnd: string;

  @IsOptional()
  @IsString()
  currency?: string;
}
