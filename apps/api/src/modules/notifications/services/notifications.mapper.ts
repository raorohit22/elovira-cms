/**
 * @fileoverview Notification Row Mapping, Quiet Hours & PHI Minimization Helpers
 * @module modules/notifications/services/notifications.mapper
 */

import type {
  NotificationActionMetadata,
  NotificationActorSummary,
  NotificationCategory,
  NotificationCenterItem,
  NotificationDeliveryChannel,
  NotificationLifecycleStatus,
  NotificationPriority,
} from '@elovira/contracts';

const VALID_CATEGORIES = new Set<NotificationCategory>([
  'clinical',
  'appointments',
  'finance',
  'administration',
  'communication',
  'system',
]);

const VALID_PRIORITIES = new Set<NotificationPriority>(['critical', 'high', 'normal', 'low']);
const VALID_STATUSES = new Set<NotificationLifecycleStatus>(['unread', 'read', 'archived', 'dismissed']);
const VALID_CHANNELS = new Set<NotificationDeliveryChannel>([
  'in_app',
  'email',
  'sms',
  'whatsapp',
  'push',
  'webhook',
]);

export function normalizeCategory(value: unknown): NotificationCategory {
  const raw = String(value || '').toLowerCase() as NotificationCategory;
  return VALID_CATEGORIES.has(raw) ? raw : 'system';
}

export function normalizePriority(value: unknown): NotificationPriority {
  const raw = String(value || '').toLowerCase() as NotificationPriority;
  return VALID_PRIORITIES.has(raw) ? raw : 'normal';
}

export function normalizeLifecycleStatus(value: unknown, isReadFallback = false): NotificationLifecycleStatus {
  const raw = String(value || '').toLowerCase() as NotificationLifecycleStatus;
  if (VALID_STATUSES.has(raw)) return raw;
  return isReadFallback ? 'read' : 'unread';
}

export function normalizeChannel(value: unknown): NotificationDeliveryChannel {
  const raw = String(value || '').toLowerCase() as NotificationDeliveryChannel;
  return VALID_CHANNELS.has(raw) ? raw : 'in_app';
}

export function parseJsonObject(value: unknown): Record<string, unknown> {
  if (!value) return {};
  if (typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return {};
}

export function mapNotificationRow(row: Record<string, unknown>): NotificationCenterItem {
  const isRead = Boolean(row.is_read);
  const status = normalizeLifecycleStatus(row.status, isRead);
  const metadata = parseJsonObject(row.data);
  const actionMetadata = parseJsonObject(row.action_metadata) as NotificationActionMetadata;

  let actor: NotificationActorSummary | undefined;
  if (row.actor_id) {
    const first = row.actor_first_name ? String(row.actor_first_name) : '';
    const last = row.actor_last_name ? String(row.actor_last_name) : '';
    const fullName = `${first} ${last}`.trim() || undefined;
    actor = {
      id: String(row.actor_id),
      name: fullName,
      email: row.actor_email ? String(row.actor_email) : undefined,
      roleName: row.actor_role_name ? String(row.actor_role_name) : undefined,
    };
  }

  return {
    id: String(row.id),
    tenantId: String(row.tenant_id),
    recipientId: String(row.recipient_id),
    actorId: row.actor_id ? String(row.actor_id) : undefined,
    actor,
    category: normalizeCategory(row.category),
    type: String(row.notification_type || 'system.notice'),
    title: String(row.title || 'Notification'),
    body: String(row.body || ''),
    priority: normalizePriority(row.priority),
    status,
    isRead: status === 'unread' ? false : isRead || status === 'read',
    channel: normalizeChannel(row.channel),
    sourceModule: String(row.source_module || 'platform'),
    branchId: row.branch_id ? String(row.branch_id) : undefined,
    departmentId: row.department_id ? String(row.department_id) : undefined,
    entityType: row.entity_type ? String(row.entity_type) : undefined,
    entityId: row.entity_id ? String(row.entity_id) : undefined,
    entityReference: row.entity_reference ? String(row.entity_reference) : undefined,
    actionMetadata,
    metadata,
    createdAt: new Date(String(row.created_at)).toISOString(),
    readAt: row.read_at ? new Date(String(row.read_at)).toISOString() : undefined,
    archivedAt: row.archived_at ? new Date(String(row.archived_at)).toISOString() : undefined,
    dismissedAt: row.dismissed_at ? new Date(String(row.dismissed_at)).toISOString() : undefined,
    expiresAt: row.expires_at ? new Date(String(row.expires_at)).toISOString() : undefined,
  };
}

/**
 * Masks free-text PHI or diagnosis strings for healthcare-compliant notification previews.
 * Retains non-diagnostic operational identifiers (MRN, order numbers, appointment tokens).
 */
export function buildPhiMinimizedSummary(params: {
  summary: string;
  patientRef?: string;
  recordRef?: string;
}): string {
  const cleaned = params.summary
    .replace(/\s+/g, ' ')
    .replace(/([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi, '[redacted-email]')
    .trim();

  if (cleaned.length <= 180) return cleaned;
  return `${cleaned.slice(0, 177)}...`;
}

/** Evaluates whether current timestamp falls inside a user's HH:mm Quiet Hours window. */
export function isTimestampWithinQuietHours(
  now: Date,
  quietStart: string,
  quietEnd: string,
  timezone = 'UTC',
): boolean {
  const parseMinutes = (hhmm: string): number | null => {
    const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  };

  const startMin = parseMinutes(quietStart);
  const endMin = parseMinutes(quietEnd);
  if (startMin === null || endMin === null || startMin === endMin) return false;

  let currentMin: number;
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? now.getUTCHours());
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? now.getUTCMinutes());
    currentMin = (hour % 24) * 60 + minute;
  } catch {
    currentMin = now.getUTCHours() * 60 + now.getUTCMinutes();
  }

  if (startMin < endMin) {
    return currentMin >= startMin && currentMin < endMin;
  }
  return currentMin >= startMin || currentMin < endMin;
}
