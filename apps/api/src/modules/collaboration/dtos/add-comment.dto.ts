/**
 * @fileoverview Data Transfer Object for Adding Comments
 * @module modules/collaboration/dtos/add-comment.dto
 */

import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddCommentDto {
  @ApiProperty({ example: 'Task', description: 'Target entity type' })
  @IsString()
  @IsNotEmpty()
  recordType: string;

  @ApiProperty({ example: 'task_9042', description: 'Target record ID' })
  @IsString()
  @IsNotEmpty()
  recordId: string;

  @ApiProperty({ example: 'Please review the updated architecture diagrams @usr_lead01', description: 'Comment text' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ example: 'cmt_parent101', description: 'Parent comment ID for thread replies' })
  @IsString()
  @IsOptional()
  parentCommentId?: string;

  @ApiPropertyOptional({ example: false, description: 'True if internal note visible only to staff', default: false })
  @IsBoolean()
  @IsOptional()
  isInternal?: boolean;
}
