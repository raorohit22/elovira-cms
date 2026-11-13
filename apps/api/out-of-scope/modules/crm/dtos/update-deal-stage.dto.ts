import { IsEnum, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { PipelineStage } from '../crm.types';

export class UpdateDealStageDto {
  @IsEnum(['PROSPECTING', 'QUALIFICATION', 'NEEDS_ANALYSIS', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'])
  stage: PipelineStage;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  probabilityPercent?: number;
}
