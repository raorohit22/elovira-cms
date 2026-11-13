/**
 * @fileoverview Enqueue Job DTO
 * @module modules/jobs/dtos/enqueue-job.dto
 */

import { IsString, IsNotEmpty, IsOptional, IsObject, IsInt, Min, Max, IsIn } from 'class-validator';

export class EnqueueJobDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  queueName?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  delay?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  attempts?: number;

  @IsOptional()
  @IsIn(['fixed', 'exponential'])
  backoffType?: 'fixed' | 'exponential';

  @IsOptional()
  @IsInt()
  @Min(100)
  backoffDelay?: number;
}
