/**
 * @fileoverview Shared Contracts for Elovira Enterprise Notification Center
 * @module @elovira/contracts/notifications
 * @description
 * Cross-boundary TypeScript contracts governing notifications, lifecycle operations,
 * recipient preferences (Quiet Hours / digest), admin rules, delivery logs, and
 * real-time WebSocket/multi-tab sync events.
 */

export type NotificationCategory =
  | 'clinical'
  | 'appointments'
  | 'finance'
  | 'administration'
  | 'communication'
  | 'system';

export type NotificationPriority = 'critical' | 'high' | 'normal' | 'low';

export type NotificationLifecycleStatus = 'unread' | 'read' | 'archived' | 'dismissed';

export type NotificationDeliveryChannel =
  | 'in_app'
  | 'email'
  | 'sms'
  | 'whatsapp'
  | 'push'
  | 'webhook';

export type NotificationDigestFrequency =
  | 'immediate'
  | 'digest_daily'
  | 'digest_weekly';

export type NotificationFeedTab =
  | 'all'
  | 'unread'
  | 'read'
  | 'mentions'
  | 'important'
  | 'archived';

export type NotificationSortBy =
  | 'newest'
  | 'oldest'
  | 'priority'
  | 'unread_first';

export type NotificationDateRangePreset = 'all' | 'today' | '7d' | '30d';

export type NotificationBulkAction =
  | 'mark_read'
  | 'mark_unread'
  | 'archive'
  | 'dismiss';

export type NotificationDeliveryStatus =
  | 'DELIVERED'
  | 'FAILED'
  | 'QUEUED'
  | 'SKIPPED';

export interface NotificationActionLink {
  label: string;
  route: string;
  entityType?: string;
  entityId?: string;
  variant?: 'primary' | 'secondary';
  requiredPermissions?: string[];
  permissionMode?: 'all' | 'any';
}

export interface NotificationActionMetadata {
  primaryAction?: NotificationActionLink;
  secondaryActions?: NotificationActionLink[];
  mentionUserIds?: string[];
  routeHint?: string;
  isMention?: boolean;
}

export interface NotificationActorSummary {
  id: string;
  name?: string;
  email?: string;
  roleName?: string;
}

export interface NotificationCenterItem {
  id: string;
  tenantId: string;
  recipientId: string;
  actorId?: string;
  actor?: NotificationActorSummary;
  category: NotificationCategory;
  type: string;
  title: string;
  body: string;
  priority: NotificationPriority;
  status: NotificationLifecycleStatus;
  isRead: boolean;
  channel: NotificationDeliveryChannel;
  sourceModule: string;
  branchId?: string;
  departmentId?: string;
  entityType?: string;
  entityId?: string;
  entityReference?: string;
  actionMetadata: NotificationActionMetadata;
  metadata: Record<string, unknown>;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  dismissedAt?: string;
  expiresAt?: string;
}

export interface NotificationInboxSummary {
  total: number;
  unreadCount: number;
  mentionsUnreadCount: number;
  importantUnreadCount: number;
  readCount: number;
  archivedCount: number;
}

export interface NotificationInboxQuery {
  tab?: NotificationFeedTab;
  status?: NotificationLifecycleStatus | 'all';
  category?: NotificationCategory | 'all';
  priority?: NotificationPriority | 'all';
  sourceModule?: string;
  search?: string;
  dateRange?: NotificationDateRangePreset;
  from?: string;
  to?: string;
  sortBy?: NotificationSortBy;
  page?: number;
  pageSize?: number;
}

export interface NotificationInboxResponse {
  items: NotificationCenterItem[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  summary: NotificationInboxSummary;
}

export interface NotificationBulkActionRequest {
  ids: string[];
  action: NotificationBulkAction;
}

export interface NotificationBulkActionResponse {
  action: NotificationBulkAction;
  updatedCount: number;
  updatedIds: string[];
  summary: NotificationInboxSummary;
}

export interface NotificationCategoryPreference {
  category: NotificationCategory;
  label: string;
  description: string;
  inAppEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  frequency: NotificationDigestFrequency;
}

export interface NotificationChannelAvailability {
  channel: NotificationDeliveryChannel;
  label: string;
  configured: boolean;
  enabled: boolean;
  provider?: string;
  reason?: string;
}

export interface NotificationPreferencesPayload {
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
  bypassDndForCritical: boolean;
  defaultFrequency: NotificationDigestFrequency;
  categories: NotificationCategoryPreference[];
  channels: NotificationChannelAvailability[];
  updatedAt?: string;
}

export interface UpdateNotificationPreferencesRequest {
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  timezone?: string;
  bypassDndForCritical?: boolean;
  defaultFrequency?: NotificationDigestFrequency;
  categories?: Array<{
    category: NotificationCategory;
    inAppEnabled?: boolean;
    emailEnabled?: boolean;
    smsEnabled?: boolean;
    whatsappEnabled?: boolean;
    frequency?: NotificationDigestFrequency;
  }>;
}

export type NotificationTargetStrategy =
  | 'assigned_practitioner'
  | 'assigned_department'
  | 'explicit_recipients'
  | 'branch_staff'
  | 'role_based'
  | 'org_admins'
  | 'mention_targets';

export interface NotificationEventRuleRecord {
  id: string;
  tenantId: string;
  eventKey: string;
  category: NotificationCategory;
  title: string;
  description?: string;
  defaultPriority: NotificationPriority;
  targetStrategy: NotificationTargetStrategy;
  targetRoles: string[];
  channels: NotificationDeliveryChannel[];
  isEnabled: boolean;
  cooldownSeconds: number;
  retentionDays: number;
  bypassDnd: boolean;
  updatedAt: string;
}

export interface UpdateNotificationEventRuleRequest {
  isEnabled?: boolean;
  defaultPriority?: NotificationPriority;
  targetRoles?: string[];
  channels?: NotificationDeliveryChannel[];
  cooldownSeconds?: number;
  retentionDays?: number;
  bypassDnd?: boolean;
}

export interface NotificationDeliveryLogRecord {
  id: string;
  tenantId: string;
  dispatchId: string;
  notificationId?: string;
  recipientUserId?: string;
  branchId?: string;
  channel: string;
  provider: string;
  recipient: string;
  subject?: string;
  status: NotificationDeliveryStatus;
  attempts: number;
  providerMessageId?: string;
  errorMessage?: string;
  failedAt?: string;
  nextRetryAt?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface NotificationRetentionPolicy {
  readRetentionDays: number;
  archivedRetentionDays: number;
  dismissedRetentionDays: number;
  deliveryLogRetentionDays: number;
}

export interface NotificationRealtimeTicketResponse {
  ticket: string;
  expiresInSeconds: number;
  wsPath: string;
}

export type NotificationRealtimeEvent =
  | {
      type: 'notification.connected';
      tenantId: string;
      userId: string;
      summary: NotificationInboxSummary;
      timestamp: string;
    }
  | {
      type: 'notification.created';
      tenantId: string;
      userId: string;
      notification: NotificationCenterItem;
      summary: NotificationInboxSummary;
      timestamp: string;
    }
  | {
      type: 'notification.updated';
      tenantId: string;
      userId: string;
      notification: NotificationCenterItem;
      summary: NotificationInboxSummary;
      timestamp: string;
    }
  | {
      type: 'notification.bulk_updated';
      tenantId: string;
      userId: string;
      action: NotificationBulkAction;
      updatedIds: string[];
      summary: NotificationInboxSummary;
      timestamp: string;
    }
  | {
      type: 'notification.read_all';
      tenantId: string;
      userId: string;
      updatedCount: number;
      summary: NotificationInboxSummary;
      timestamp: string;
    }
  | {
      type: 'notification.unread_count';
      tenantId: string;
      userId: string;
      summary: NotificationInboxSummary;
      timestamp: string;
    };
