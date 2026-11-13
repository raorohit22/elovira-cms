/**
 * @fileoverview Data Transfer Object for Creating Roles
 * @module modules/iam/dtos/create-role.dto
 */

import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Specification for defining a new role within a tenant.
 */
export class CreateRoleDto {
  @ApiProperty({ example: 'Organization Administrator', description: 'Human-readable role title' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Full access to organization settings and users',
    description: 'Detailed description of role responsibilities',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: ['users:*', 'tenancy:read'],
    description: 'Collection of granular permission strings assigned to this role',
  })
  @IsArray()
  @IsString({ each: true })
  permissions: string[];
}
