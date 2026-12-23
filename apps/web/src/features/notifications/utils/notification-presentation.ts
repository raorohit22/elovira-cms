/**
 * @fileoverview Presentation Helpers, Date Grouping & Permission-Checked Deep Links
 * @module features/notifications/utils/notification-presentation
 */

import type { ComponentType } from 'react';
import {
  Bell,
  CalendarClock,
  CircleDollarSign,
  MessageSquare,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import type {
  NotificationActionLink,
  NotificationCategory,
  NotificationCenterItem,
  NotificationPriority,
} from '@elovira/contracts';
import { isRouteAuthorized } from '@/config/route-permissions';
import { hasAllPermissions, hasAnyPermission } from '@/lib/permissions';
import type { AuthUser } from '@/store/auth';

export interface CategoryPresentation {
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string }>;
  tintClass: string;
}

export const CATEGORY_META: Record<NotificationCategory, CategoryPresentation> = {
  clinical: {
    label: 'Clinical & Diagnostics',
    shortLabel: 'Clinical',
    icon: Stethoscope,
    tintClass: 'bg-info/10 text-info',
  },
  appointments: {
    label: 'Appointments & Queue',
    shortLabel: 'Appointments',
    icon: CalendarClock,
    tintClass: 'bg-primary/10 text-primary',
  },
  finance: {
    label: 'Billing & Finance',
    shortLabel: 'Finance',
    icon: CircleDollarSign,
    tintClass: 'bg-success/10 text-success',
  },
  administration: {
    label: 'Administration & HRM',
    shortLabel: 'Admin',
    icon: Bell,
    tintClass: 'bg-secondary/60 text-foreground',
  },
  communication: {
    label: 'Messages & Mentions',
    shortLabel: 'Messages',
    icon: MessageSquare,
    tintClass: 'bg-primary/10 text-primary',
  },
  system: {
    label: 'Security & System',
    shortLabel: 'System',
    icon: ShieldAlert,
    tintClass: 'bg-danger/10 text-danger',
  },
};

export const PRIORITY_META: Record<
  NotificationPriority,
  { label: string; badgeVariant: 'danger' | 'warning' | 'secondary' | 'neutral'; borderClass: string }
> = {
  critical: { label: 'Critical', badgeVariant: 'danger', borderClass: 'border-l-2 border-l-danger' },
  high: { label: 'High', badgeVariant: 'warning', borderClass: 'border-l-2 border-l-warning' },
  normal: { label: 'Normal', badgeVariant: 'secondary', borderClass: '' },
  low: { label: 'Low', badgeVariant: 'neutral', borderClass: '' },
};

export function formatRelativeNotificationTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatFullNotificationTimestamp(isoDate?: string): string {
  if (!isoDate) return '—';
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export type NotificationDateBucket = 'Today' | 'Yesterday' | 'Earlier This Week' | 'Earlier';

export function getDateBucket(isoDate: string): NotificationDateBucket {
  const dt = new Date(isoDate);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86_400_000;
  const startOfWeek = startOfToday - 6 * 86_400_000;
  const ts = dt.getTime();
  if (ts >= startOfToday) return 'Today';
  if (ts >= startOfYesterday) return 'Yesterday';
  if (ts >= startOfWeek) return 'Earlier This Week';
  return 'Earlier';
}

export function groupNotifications(
  items: NotificationCenterItem[],
  mode: 'date' | 'category',
): Array<{ groupLabel: string; items: NotificationCenterItem[] }> {
  const buckets = new Map<string, NotificationCenterItem[]>();
  for (const item of items) {
    const key =
      mode === 'category'
        ? CATEGORY_META[item.category]?.label || item.category
        : getDateBucket(item.createdAt);
    const list = buckets.get(key) || [];
    list.push(item);
    buckets.set(key, list);
  }
  return Array.from(buckets.entries()).map(([groupLabel, groupItems]) => ({
    groupLabel,
    items: groupItems,
  }));
}

function isSafeInternalRoute(route?: string): boolean {
  if (!route) return false;
  return route.startsWith('/') && !route.startsWith('//') && !/^javascript:/i.test(route);
}

function isActionPermitted(action: NotificationActionLink, user: AuthUser | null): boolean {
  if (!isSafeInternalRoute(action.route) || !user) return false;
  if (!isRouteAuthorized(action.route, user)) return false;
  const perms = action.requiredPermissions;
  if (!perms || perms.length === 0) return true;
  if (action.permissionMode === 'any') return hasAnyPermission(perms, user);
  return hasAllPermissions(perms, user);
}

export interface ResolvedNotificationNavigation {
  primaryAction: NotificationActionLink | null;
  secondaryActions: NotificationActionLink[];
  hasBlockedTarget: boolean;
  blockedMessage?: string;
}

export function resolveSafeNotificationNavigation(
  item: NotificationCenterItem,
  user: AuthUser | null,
): ResolvedNotificationNavigation {
  const candidates: NotificationActionLink[] = [];
  if (item.actionMetadata?.primaryAction) {
    candidates.push(item.actionMetadata.primaryAction);
  }
  if (Array.isArray(item.actionMetadata?.secondaryActions)) {
    candidates.push(...item.actionMetadata.secondaryActions);
  }

  const permitted = candidates.filter((c) => isActionPermitted(c, user));
  if (permitted.length > 0) {
    return {
      primaryAction: permitted[0],
      secondaryActions: permitted.slice(1),
      hasBlockedTarget: false,
    };
  }

  if (candidates.length > 0) {
    return {
      primaryAction: null,
      secondaryActions: [],
      hasBlockedTarget: true,
      blockedMessage:
        'Your current role or branch permissions do not permit opening the linked record directly.',
    };
  }

  return {
    primaryAction: null,
    secondaryActions: [],
    hasBlockedTarget: false,
  };
}
