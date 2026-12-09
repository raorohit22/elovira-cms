/**
 * @fileoverview Notification & Communication Infrastructure Types (Module 12)
 * @module modules/notifications/notifications.types
 * @description
 * Defines data structures and contracts for multi-channel notification dispatch,
 * parameterized templates, delivery tracking, and user inbox management.
 *
 * @enterprise-standard MNC Multi-Channel Communications & In-App Notification Standard
 */

export type NotificationChannel = 'in_app' | 'email' | 'sms' | 'push' | 'webhook';
export type NotificationStatus = 'pending' | 'sent' | 'delivered' | 'failed';

/**
 * Reusable notification template with parameterized placeholders (e.g. {{userName}}).
 */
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

/**
 * Dispatched notification instance in a user's inbox or communication history.
 */
export interface NotificationRecord {
  id: string;
  recipientId: string;
  channel: NotificationChannel;
  title: string;
  body: string;
  isRead: boolean;
  readAt?: Date;
  status: NotificationStatus;
  metadata?: Record<string, unknown>;
  tenantId: string;
  createdAt: Date;
}
