/**
 * @fileoverview Data Transfer Object for Creating Notification Templates
 * @module modules/notifications/dtos/create-template.dto
 */

import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationChannel } from '../notifications.types';

export class CreateNotificationTemplateDto {
  @ApiProperty({ example: 'welcome_email', description: 'Unique template identifier' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'email', enum: ['in_app', 'email', 'sms', 'push', 'webhook'] })
  @IsIn(['in_app', 'email', 'sms', 'push', 'webhook'])
  @IsNotEmpty()
  channel: NotificationChannel;

  @ApiPropertyOptional({ example: 'Welcome to {{organizationName}}, {{userName}}!' })
  @IsString()
  @IsOptional()
  subjectTemplate?: string;

  @ApiProperty({ example: 'Hello {{userName}}, your account has been provisioned.' })
  @IsString()
  @IsNotEmpty()
  bodyTemplate: string;

  @ApiProperty({ example: ['userName', 'organizationName'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  variables: string[];

  @ApiPropertyOptional({ example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
