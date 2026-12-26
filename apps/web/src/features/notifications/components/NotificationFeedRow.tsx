/**
 * @fileoverview Selectable Notification Center Feed Row (Density-Aware)
 * @module features/notifications/components/NotificationFeedRow
 */

import { Archive, Check, Clock, ExternalLink, MailOpen, Trash2 } from 'lucide-react';
import { Badge, Button, Checkbox } from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import type { NotificationCenterItem } from '@elovira/contracts';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/store/auth';
import {
  CATEGORY_META,
  PRIORITY_META,
  formatRelativeNotificationTime,
  resolveSafeNotificationNavigation,
} from '../utils/notification-presentation';

export interface NotificationFeedRowProps {
  item: NotificationCenterItem;
  user: AuthUser | null;
  selected: boolean;
  isActiveDetail: boolean;
  onToggleSelect: (id: string) => void;
  onOpenDetail: (item: NotificationCenterItem) => void;
  onMarkRead: (id: string) => void;
  onMarkUnread: (id: string) => void;
  onArchive: (id: string) => void;
  onDismiss: (id: string) => void;
  onNavigate: (route: string) => void;
}

export function NotificationFeedRow({
  item,
  user,
  selected,
  isActiveDetail,
  onToggleSelect,
  onOpenDetail,
  onMarkRead,
  onMarkUnread,
  onArchive,
  onDismiss,
  onNavigate,
}: NotificationFeedRowProps) {
  const catMeta = CATEGORY_META[item.category] || CATEGORY_META.system;
  const prioMeta = PRIORITY_META[item.priority] || PRIORITY_META.normal;
  const isUnread = item.status === 'unread' || !item.isRead;
  const nav = resolveSafeNotificationNavigation(item, user);

  return (
    <div
      data-testid={`notification-row-${item.id}`}
      data-icon-trigger="true"
      className={cn(
        'group flex items-start gap-2.5 border-b border-border px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)] transition-colors cursor-pointer',
        isActiveDetail
          ? 'bg-primary/[0.08]'
          : isUnread
            ? 'bg-primary/[0.03] hover:bg-muted/50'
            : 'bg-card hover:bg-muted/40',
        prioMeta.borderClass,
      )}
      onClick={() => onOpenDetail(item)}
    >
      <div
        className="pt-1 shrink-0"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <Checkbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(item.id)}
          aria-label={`Select notification ${item.title}`}
        />
      </div>

      <div
        className={cn(
          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          catMeta.tintClass,
        )}
      >
        <AnimatedIcon name={catMeta.iconKey} size={20} />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {isUnread && (
              <span
                aria-label="Unread"
                className="h-2 w-2 rounded-full bg-primary shrink-0"
              />
            )}
            <span
              className={cn(
                'text-[var(--density-text-body,0.8125rem)] truncate',
                isUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground/90',
              )}
            >
              {item.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{formatRelativeNotificationTime(item.createdAt)}</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2 leading-snug">{item.body}</p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="h-5 px-1.5 text-[10px] capitalize">
              {item.sourceModule}
            </Badge>
            {item.entityReference && (
              <Badge variant="secondary" className="h-5 px-1.5 text-[10px] font-mono">
                {item.entityReference}
              </Badge>
            )}
            {(item.priority === 'critical' || item.priority === 'high') && (
              <Badge variant={prioMeta.badgeVariant} className="h-5 px-1.5 text-[10px]">
                {prioMeta.label}
              </Badge>
            )}
          </div>

          <div
            className="flex items-center gap-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {nav.primaryAction && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="h-6 px-2 text-[11px]"
                onClick={() => {
                  if (isUnread) onMarkRead(item.id);
                  onNavigate(nav.primaryAction!.route);
                }}
              >
                <span>{nav.primaryAction.label}</span>
                <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-xxs"
              title={isUnread ? 'Mark as read' : 'Mark as unread'}
              aria-label={isUnread ? 'Mark as read' : 'Mark as unread'}
              onClick={() => (isUnread ? onMarkRead(item.id) : onMarkUnread(item.id))}
            >
              {isUnread ? (
                <Check className="h-3.5 w-3.5 text-primary" />
              ) : (
                <MailOpen className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </Button>
            {item.status !== 'archived' && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xxs"
                title="Archive notification"
                aria-label="Archive notification"
                onClick={() => onArchive(item.id)}
              >
                <Archive className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-xxs"
              title="Dismiss notification"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(item.id)}
            >
              <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-danger" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
