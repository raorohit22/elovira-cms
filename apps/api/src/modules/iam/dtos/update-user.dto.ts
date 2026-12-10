/**
 * @fileoverview Data Transfer Object for Updating Organization User & Role Assignments
 * @module modules/iam/dtos/update-user.dto
 */

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Dr. Rajesh Patel' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiPropertyOptional({ type: [String], example: ['role_doctor'] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  roles?: string[];

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'NewStrongPass123!', minLength: 8 })
  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}
