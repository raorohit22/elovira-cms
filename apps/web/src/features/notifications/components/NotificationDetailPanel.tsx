/**
 * @fileoverview Notification Center Detail Inspector Panel (Split-View & Mobile Drawer)
 * @module features/notifications/components/NotificationDetailPanel
 */

import { useNavigate } from 'react-router';
import {
  AlertTriangle,
  Archive,
  Check,
  Clock,
  ExternalLink,
  MailOpen,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Alert, AlertDescription, Badge, Button, Separator, StatusBadge } from '@elovira/ui';
import type { NotificationCenterItem } from '@elovira/contracts';
import { useAuthStore } from '@/store/auth';
import {
  CATEGORY_META,
  PRIORITY_META,
  formatFullNotificationTimestamp,
  resolveSafeNotificationNavigation,
} from '../utils/notification-presentation';

export interface NotificationDetailPanelProps {
  item: NotificationCenterItem;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
  onArchive: (id: string) => void;
  onDismiss: (id: string) => void;
}

export function NotificationDetailPanel({
  item,
  onMarkRead,
  onMarkUnread,
  onArchive,
  onDismiss,
}: NotificationDetailPanelProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const catMeta = CATEGORY_META[item.category] || CATEGORY_META.system;
  const prioMeta = PRIORITY_META[item.priority] || PRIORITY_META.normal;
  const nav = resolveSafeNotificationNavigation(item, user);
  const isUnread = item.status === 'unread' || !item.isRead;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={prioMeta.badgeVariant} className="text-[11px]">
            {prioMeta.label} Priority
          </Badge>
          <StatusBadge
            status={item.status}
            tone={isUnread ? 'info' : item.status === 'archived' ? 'neutral' : 'success'}
          />
          <Badge variant="outline" className="text-[11px]">
            {catMeta.label}
          </Badge>
        </div>

        <h3 className="text-base font-semibold text-foreground leading-snug">{item.title}</h3>
        <p className="text-[var(--density-text-body,0.8125rem)] text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {item.body}
        </p>
      </div>

      {/* Primary Lifecycle Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="xs"
          variant={isUnread ? 'default' : 'outline'}
          onClick={() => (isUnread ? onMarkRead(item.id) : onMarkUnread(item.id))}
        >
          {isUnread ? (
            <>
              <Check className="h-3.5 w-3.5 mr-1" /> Mark as Read
            </>
          ) : (
            <>
              <MailOpen className="h-3.5 w-3.5 mr-1" /> Mark Unread
            </>
          )}
        </Button>

        {item.status !== 'archived' && (
          <Button type="button" size="xs" variant="outline" onClick={() => onArchive(item.id)}>
            <Archive className="h-3.5 w-3.5 mr-1" /> Archive
          </Button>
        )}

        <Button
          type="button"
          size="xs"
          variant="outline"
          className="text-danger hover:text-danger"
          onClick={() => onDismiss(item.id)}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" /> Dismiss
        </Button>
      </div>

      <Separator />

      {/* Verified Deep-Link Actions */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Workflow Actions
        </p>
        {nav.primaryAction ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (isUnread) onMarkRead(item.id);
                navigate(nav.primaryAction!.route);
              }}
            >
              <span>{nav.primaryAction.label}</span>
              <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
            </Button>
            {nav.secondaryActions.map((sec) => (
              <Button
                key={sec.route}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  if (isUnread) onMarkRead(item.id);
                  navigate(sec.route);
                }}
              >
                {sec.label}
              </Button>
            ))}
          </div>
        ) : nav.hasBlockedTarget ? (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-xs">{nav.blockedMessage}</AlertDescription>
          </Alert>
        ) : (
          <p className="text-xs text-muted-foreground">
            Informational alert — no direct module redirect attached.
          </p>
        )}
      </div>

      <Separator />

      {/* Audit & Traceability Context */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Source Module</dt>
          <dd className="font-medium text-foreground capitalize mt-0.5">{item.sourceModule}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Event Type</dt>
          <dd className="font-mono text-[11px] text-foreground mt-0.5 break-all">{item.type}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Related Entity</dt>
          <dd className="font-medium text-foreground mt-0.5">
            {item.entityType ? `${item.entityType}` : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Record Reference</dt>
          <dd className="font-mono text-[11px] text-foreground mt-0.5">
            {item.entityReference || item.entityId || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground flex items-center gap-1">
            <UserCheck className="h-3 w-3" /> Initiating Actor
          </dt>
          <dd className="font-medium text-foreground mt-0.5">
            {item.actor?.name || item.actor?.email || item.actorId || 'System Workflow'}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Delivery Channel</dt>
          <dd className="font-medium text-foreground uppercase mt-0.5">{item.channel}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" /> Created At
          </dt>
          <dd className="text-foreground mt-0.5">{formatFullNotificationTimestamp(item.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Read At</dt>
          <dd className="text-foreground mt-0.5">{formatFullNotificationTimestamp(item.readAt)}</dd>
        </div>
      </dl>
    </div>
  );
}
