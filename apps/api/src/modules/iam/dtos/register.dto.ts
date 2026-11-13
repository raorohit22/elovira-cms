/**
 * @fileoverview Data Transfer Object for User Registration
 * @module modules/iam/dtos/register.dto
 */

import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Payload required to register a new user account.
 */
export class RegisterDto {
  @ApiProperty({ example: 'user@example.com', description: 'User corporate email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongP@ssw0rd123', description: 'Account password (minimum 8 characters)' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John Doe', description: 'Full legal or display name' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'tenant_default', description: 'Organization or tenant partition identifier' })
  @IsString()
  @IsNotEmpty()
  tenantId: string;
}
