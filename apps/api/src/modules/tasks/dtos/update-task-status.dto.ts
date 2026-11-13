/**
 * @fileoverview Data Transfer Object for Updating Task Status
 * @module modules/tasks/dtos/update-task-status.dto
 */

import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from '../tasks.types';

export class UpdateTaskStatusDto {
  @ApiProperty({ example: 'completed', enum: ['pending', 'in_progress', 'completed', 'cancelled'] })
  @IsIn(['pending', 'in_progress', 'completed', 'cancelled'])
  @IsNotEmpty()
  status: TaskStatus;

  @ApiPropertyOptional({ example: 'Completed after all evidence was attached' })
  @IsString()
  @IsOptional()
  comment?: string;
}
