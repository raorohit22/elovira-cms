/**
 * @fileoverview Data Transfer Object for User Invitations
 * @module modules/teams/dtos/invite-user.dto
 */

import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InviteUserDto {
  @ApiProperty({ example: 'collaborator@enterprise.com', description: 'Invitee email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'role_member', description: 'Assigned initial role ID' })
  @IsString()
  @IsNotEmpty()
  roleId: string;

  @ApiPropertyOptional({ example: 'team_core_eng', description: 'Optional initial team to join' })
  @IsString()
  @IsOptional()
  teamId?: string;
}
