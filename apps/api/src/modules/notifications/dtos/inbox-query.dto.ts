/**
 * @fileoverview Validated DTOs for Notification Center Inbox, Bulk Operations, Preferences & Rules
 * @module modules/notifications/dtos/inbox-query.dto
 */

import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  NotificationBulkAction,
  NotificationCategory,
  NotificationDateRangePreset,
  NotificationDeliveryChannel,
  NotificationDigestFrequency,
  NotificationFeedTab,
  NotificationLifecycleStatus,
  NotificationPriority,
  NotificationSortBy,
} from '@elovira/contracts';

const CATEGORIES: NotificationCategory[] = [
  'clinical',
  'appointments',
  'finance',
  'administration',
  'communication',
  'system',
];

const PRIORITIES: NotificationPriority[] = ['critical', 'high', 'normal', 'low'];
const CHANNELS: NotificationDeliveryChannel[] = ['in_app', 'email', 'sms', 'whatsapp', 'push', 'webhook'];
const FREQUENCIES: NotificationDigestFrequency[] = ['immediate', 'digest_daily', 'digest_weekly'];

export class InboxQueryDto {
  @ApiPropertyOptional({ enum: ['all', 'unread', 'read', 'mentions', 'important', 'archived'] })
  @IsOptional()
  @IsIn(['all', 'unread', 'read', 'mentions', 'important', 'archived'])
  tab?: NotificationFeedTab;

  @ApiPropertyOptional({ enum: ['all', 'unread', 'read', 'archived', 'dismissed'] })
  @IsOptional()
  @IsIn(['all', 'unread', 'read', 'archived', 'dismissed'])
  status?: NotificationLifecycleStatus | 'all';

  @ApiPropertyOptional({ enum: ['all', ...CATEGORIES] })
  @IsOptional()
  @IsIn(['all', ...CATEGORIES])
  category?: NotificationCategory | 'all';

  @ApiPropertyOptional({ enum: ['all', ...PRIORITIES] })
  @IsOptional()
  @IsIn(['all', ...PRIORITIES])
  priority?: NotificationPriority | 'all';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceModule?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['all', 'today', '7d', '30d'] })
  @IsOptional()
  @IsIn(['all', 'today', '7d', '30d'])
  dateRange?: NotificationDateRangePreset;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({ enum: ['newest', 'oldest', 'priority', 'unread_first'] })
  @IsOptional()
  @IsIn(['newest', 'oldest', 'priority', 'unread_first'])
  sortBy?: NotificationSortBy;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 25 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @ApiPropertyOptional({ description: 'Legacy boolean filter preserved for compatibility' })
  @IsOptional()
  @IsString()
  unreadOnly?: string;
}

export class BulkNotificationActionDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsString({ each: true })
  ids!: string[];

  @ApiProperty({ enum: ['mark_read', 'mark_unread', 'archive', 'dismiss'] })
  @IsIn(['mark_read', 'mark_unread', 'archive', 'dismiss'])
  action!: NotificationBulkAction;
}

export class CategoryPreferenceItemDto {
  @ApiProperty({ enum: CATEGORIES })
  @IsIn(CATEGORIES)
  category!: NotificationCategory;

  @IsOptional()
  @IsBoolean()
  inAppEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  whatsappEnabled?: boolean;

  @IsOptional()
  @IsIn(FREQUENCIES)
  frequency?: NotificationDigestFrequency;
}

export class UpdatePreferencesDto {
  @IsOptional()
  @IsBoolean()
  quietHoursEnabled?: boolean;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  quietHoursStart?: string;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  quietHoursEnd?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsBoolean()
  bypassDndForCritical?: boolean;

  @IsOptional()
  @IsIn(FREQUENCIES)
  defaultFrequency?: NotificationDigestFrequency;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryPreferenceItemDto)
  categories?: CategoryPreferenceItemDto[];
}

export class UpdateNotificationRuleDto {
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsIn(PRIORITIES)
  defaultPriority?: NotificationPriority;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetRoles?: string[];

  @IsOptional()
  @IsArray()
  @IsIn(CHANNELS, { each: true })
  channels?: NotificationDeliveryChannel[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  cooldownSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  retentionDays?: number;

  @IsOptional()
  @IsBoolean()
  bypassDnd?: boolean;
}

export class UpdateRetentionPolicyDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(7)
  @Max(3650)
  readRetentionDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(7)
  @Max(3650)
  archivedRetentionDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  dismissedRetentionDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(7)
  @Max(3650)
  deliveryLogRetentionDays?: number;
}
