/**
 * @fileoverview Data Transfer Object for Creating Tasks
 * @module modules/tasks/dtos/create-task.dto
 */

import { IsArray, IsDateString, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority } from '../tasks.types';

export class CreateTaskDto {
  @ApiProperty({ example: 'Complete SOC 2 Access Review', description: 'Task title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Perform quarterly user privileges and IAM role audit' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'usr_analyst101', description: 'Assigned employee ID' })
  @IsString()
  @IsOptional()
  assigneeId?: string;

  @ApiPropertyOptional({ example: 'high', enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' })
  @IsIn(['low', 'normal', 'high', 'urgent'])
  @IsOptional()
  priority?: TaskPriority;

  @ApiPropertyOptional({ example: '2026-11-01T00:00:00Z', description: 'Target deadline timestamp' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiPropertyOptional({ example: ['task_prerequisite_01'], description: 'IDs of prerequisite tasks' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  dependencyTaskIds?: string[];
}
