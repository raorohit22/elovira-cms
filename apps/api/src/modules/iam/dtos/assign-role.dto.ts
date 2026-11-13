/**
 * @fileoverview Data Transfer Object for Role Assignment
 * @module modules/iam/dtos/assign-role.dto
 */

import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Payload specifying user and role identifiers for role assignment.
 */
export class AssignRoleDto {
  @ApiProperty({ example: 'usr_12345', description: 'Target user identifier' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 'role_admin', description: 'Role identifier to grant' })
  @IsString()
  @IsNotEmpty()
  roleId: string;
}
