/**
 * @fileoverview Data Transfer Object for Creating Teams
 * @module modules/teams/dtos/create-team.dto
 */

import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ example: 'Platform Infrastructure Engineering', description: 'Team name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Core architecture and cloud infrastructure team' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'usr_leader101', description: 'Designated team lead user ID' })
  @IsString()
  @IsOptional()
  leaderId?: string;
}
