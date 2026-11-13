/**
 * @fileoverview Data Transfer Object for Adding Team Members
 * @module modules/teams/dtos/add-team-member.dto
 */

import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddTeamMemberDto {
  @ApiProperty({ example: 'usr_member101', description: 'User ID to add to team' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiPropertyOptional({ example: 'member', enum: ['leader', 'member', 'guest'], default: 'member' })
  @IsIn(['leader', 'member', 'guest'])
  @IsOptional()
  role?: 'leader' | 'member' | 'guest';
}
