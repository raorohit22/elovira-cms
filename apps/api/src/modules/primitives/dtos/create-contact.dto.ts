/**
 * @fileoverview Data Transfer Object for Registering Contacts
 * @module modules/primitives/dtos/create-contact.dto
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContactDto {
  @ApiProperty({ example: 'Sarah', description: 'Given / first name' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Connor', description: 'Family / last name' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiPropertyOptional({ example: 'sarah.connor@enterprise.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: '+14155552671', description: 'International telephone in E.164 format' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: 'VP of Platform Architecture' })
  @IsString()
  @IsOptional()
  designation?: string;

  @ApiPropertyOptional({
    example: 'email',
    enum: ['email', 'phone', 'sms', 'whatsapp'],
    default: 'email',
  })
  @IsIn(['email', 'phone', 'sms', 'whatsapp'])
  @IsOptional()
  preferredChannel?: 'email' | 'phone' | 'sms' | 'whatsapp';
}
