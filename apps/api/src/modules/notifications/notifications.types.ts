/**
 * @fileoverview Notification & Communication Infrastructure Types (Module 12)
 * @module modules/notifications/notifications.types
 */

import type {
  NotificationActionMetadata,
  NotificationActorSummary,
  NotificationBulkAction,
  NotificationCategory,
  NotificationCenterItem,
  NotificationDateRangePreset,
  NotificationDeliveryChannel,
  NotificationDeliveryLogRecord,
  NotificationDeliveryStatus,
  NotificationDigestFrequency,
  NotificationEventRuleRecord,
  NotificationFeedTab,
  NotificationInboxQuery,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationLifecycleStatus,
  NotificationPreferencesPayload,
  NotificationPriority,
  NotificationRetentionPolicy,
  NotificationSortBy,
  NotificationTargetStrategy,
} from '@elovira/contracts';

export type {
  NotificationActionMetadata,
  NotificationActorSummary,
  NotificationBulkAction,
  NotificationCategory,
  NotificationCenterItem,
  NotificationDateRangePreset,
  NotificationDeliveryChannel,
  NotificationDeliveryLogRecord,
  NotificationDeliveryStatus,
  NotificationDigestFrequency,
  NotificationEventRuleRecord,
  NotificationFeedTab,
  NotificationInboxQuery,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationLifecycleStatus,
  NotificationPreferencesPayload,
  NotificationPriority,
  NotificationRetentionPolicy,
  NotificationSortBy,
  NotificationTargetStrategy,
};

export type NotificationChannel = 'in_app' | 'email' | 'sms' | 'whatsapp' | 'push' | 'webhook';
export type NotificationStatus = 'pending' | 'sent' | 'delivered' | 'failed';

export interface NotificationTemplateRecord {
  id: string;
  name: string;
  channel: NotificationChannel;
  subjectTemplate?: string;
  bodyTemplate: string;
  variables: string[];
  isActive?: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationRecord {
  id: string;
  recipientId: string;
  actorId?: string;
  actor?: NotificationActorSummary;
  channel: NotificationChannel;
  category?: NotificationCategory;
  type?: string;
  title: string;
  body: string;
  priority?: NotificationPriority;
  lifecycleStatus?: NotificationLifecycleStatus;
  isRead: boolean;
  readAt?: Date;
  archivedAt?: Date;
  dismissedAt?: Date;
  expiresAt?: Date;
  status: NotificationStatus;
  sourceModule?: string;
  branchId?: string;
  departmentId?: string;
  entityType?: string;
  entityId?: string;
  entityReference?: string;
  actionMetadata?: NotificationActionMetadata;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
  tenantId: string;
  createdAt: Date;
}

export interface CreateStructuredNotificationInput {
  tenantId: string;
  recipientId: string;
  actorId?: string;
  channel?: NotificationChannel;
  category?: NotificationCategory;
  type?: string;
  title: string;
  body: string;
  priority?: NotificationPriority;
  sourceModule?: string;
  branchId?: string;
  departmentId?: string;
  entityType?: string;
  entityId?: string;
  entityReference?: string;
  actionMetadata?: NotificationActionMetadata;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
  expiresAt?: Date;
}
