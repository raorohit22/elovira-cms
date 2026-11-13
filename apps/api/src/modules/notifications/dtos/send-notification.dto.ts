/**
 * @fileoverview Data Transfer Object for Dispatching Notifications
 * @module modules/notifications/dtos/send-notification.dto
 */

import { IsIn, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationChannel } from '../notifications.types';

export class SendNotificationDto {
  @ApiProperty({ example: 'usr_recipient101', description: 'Target user ID' })
  @IsString()
  @IsNotEmpty()
  recipientId: string;

  @ApiPropertyOptional({ example: 'in_app', enum: ['in_app', 'email', 'sms', 'push', 'webhook'], default: 'in_app' })
  @IsIn(['in_app', 'email', 'sms', 'push', 'webhook'])
  @IsOptional()
  channel?: NotificationChannel;

  @ApiPropertyOptional({ example: 'welcome_email', description: 'Template ID if using parameterized template' })
  @IsString()
  @IsOptional()
  templateName?: string;

  @ApiPropertyOptional({ example: 'Security Alert: New Login' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'Your account was accessed from a new IP address.' })
  @IsString()
  @IsOptional()
  body?: string;

  @ApiPropertyOptional({ example: { userName: 'Sarah', organizationName: 'Acme Corp' } })
  @IsObject()
  @IsOptional()
  variables?: Record<string, string>;
}
