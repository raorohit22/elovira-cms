/**
 * @fileoverview Data Transfer Object for Requesting Approvals
 * @module modules/tasks/dtos/create-approval.dto
 */

import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApprovalRequestDto {
  @ApiProperty({ example: 'Production Firewall Rule Change', description: 'Approval title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Request to permit outbound port 443 to partner API' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'usr_approver01', description: 'Designated approver user ID' })
  @IsString()
  @IsNotEmpty()
  approverId: string;

  @ApiPropertyOptional({ example: 'SecurityPolicy' })
  @IsString()
  @IsOptional()
  entityType?: string;

  @ApiPropertyOptional({ example: 'sec_pol_9042' })
  @IsString()
  @IsOptional()
  entityId?: string;
}
