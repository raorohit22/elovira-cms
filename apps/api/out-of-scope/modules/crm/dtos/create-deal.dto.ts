import { IsString, IsNotEmpty, IsNumber, Min, Max, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { PipelineStage } from '../crm.types';

export class CreateDealDto {
  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsString()
  @IsNotEmpty()
  dealName: string;

  @IsNumber()
  @Min(0)
  dealAmount: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  probabilityPercent?: number;

  @IsOptional()
  @IsEnum(['PROSPECTING', 'QUALIFICATION', 'NEEDS_ANALYSIS', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'])
  stage?: PipelineStage;

  @IsOptional()
  @IsDateString()
  expectedCloseDate?: string;

  @IsOptional()
  @IsString()
  leadId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
