/**
 * @fileoverview Data Transfer Object for Deciding Approvals
 * @module modules/tasks/dtos/decide-approval.dto
 */

import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DecideApprovalDto {
  @ApiProperty({ example: 'approved', enum: ['approved', 'rejected', 'escalated'] })
  @IsIn(['approved', 'rejected', 'escalated'])
  @IsNotEmpty()
  decision: 'approved' | 'rejected' | 'escalated';

  @ApiPropertyOptional({ example: 'Approved after review of vulnerability scan results' })
  @IsString()
  @IsOptional()
  comment?: string;
}
