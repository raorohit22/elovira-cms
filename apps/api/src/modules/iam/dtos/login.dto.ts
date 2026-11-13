/**
 * @fileoverview Data Transfer Object for User Authentication
 * @module modules/iam/dtos/login.dto
 */

import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Credentials submitted to authenticate a user session.
 */
export class LoginDto {
  @ApiProperty({ example: 'user@example.com', description: 'Registered user email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongP@ssw0rd123', description: 'Account password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
