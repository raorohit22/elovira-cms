/**
 * @fileoverview Enterprise Global Header Notification Bell & Quick-Inbox Popover
 * @module components/common/NotificationDropdown
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  ArrowRight,
  Check,
  CheckCheck,
  Clock,
  ExternalLink,
  MailOpen,
  Settings,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import type { NotificationFeedTab } from '@elovira/contracts';
import {
  EMPTY_NOTIFICATION_SUMMARY,
  useDismissNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useMarkNotificationUnread,
  useNotificationCenter,
  useNotificationSummary,
} from '@/lib/hooks/use-notifications-live';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import {
  CATEGORY_META,
  PRIORITY_META,
  formatRelativeNotificationTime,
  resolveSafeNotificationNavigation,
} from '@/features/notifications/utils/notification-presentation';

const POPOVER_TABS: ReadonlyArray<{ value: NotificationFeedTab; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'mentions', label: 'Mentions' },
  { value: 'important', label: 'Important' },
];

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NotificationFeedTab>('all');
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: summary = EMPTY_NOTIFICATION_SUMMARY } = useNotificationSummary();
  const {
    data: feed,
    isLoading,
    isError,
    refetch,
  } = useNotificationCenter({ tab: activeTab, page: 1, pageSize: 15 }, open);

  const markRead = useMarkNotificationRead();
  const markUnread = useMarkNotificationUnread();
  const markAllRead = useMarkAllNotificationsRead();
  const dismiss = useDismissNotification();

  const items = feed?.items || [];
  const effectiveSummary = feed?.summary || summary;
  const unreadCount = effectiveSummary.unreadCount;
  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-testid="header-notifications-trigger"
          data-title="Notifications"
          aria-label={
            unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
          }
          className="relative border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors"
        >
          <AnimatedIcon name="notifications" size={20} active={unreadCount > 0} />
          {unreadCount > 0 && (
            <span
              data-testid="header-notifications-badge"
              className="absolute -right-1.5 -top-1.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[var(--topbar-bg)]"
            >
              {badgeText}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(94vw,440px)] max-h-[680px] p-0 flex flex-col overflow-hidden bg-popover text-popover-foreground border border-border shadow-lg"
      >
        {/* Sticky Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-border bg-card px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)]">
          <div className="flex items-center gap-2 min-w-0">
            <h6 className="m-0 text-sm font-semibold text-foreground truncate">Notifications</h6>
            {unreadCount > 0 && (
              <Badge variant="danger" className="h-5 px-1.5 text-[11px] font-semibold">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={unreadCount === 0 || markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
              className="text-xs gap-1"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              asChild
              aria-label="Notification Settings"
              data-title="Notification Settings"
            >
              <Link to="/notifications-settings" onClick={() => setOpen(false)}>
                <Settings className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Quick Category Tabs */}
        <div className="shrink-0 border-b border-border bg-muted/20 px-[var(--density-card-p,0.875rem)] py-1.5">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as NotificationFeedTab)}
          >
            <TabsList className="w-full grid grid-cols-4 h-[var(--density-tabs-h,2rem)]">
              {POPOVER_TABS.map((tab) => {
                const count =
                  tab.value === 'unread'
                    ? effectiveSummary.unreadCount
                    : tab.value === 'mentions'
                      ? effectiveSummary.mentionsUnreadCount
                      : tab.value === 'important'
                        ? effectiveSummary.importantUnreadCount
                        : null;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="text-xs gap-1 px-1.5"
                  >
                    <span>{tab.label}</span>
                    {typeof count === 'number' && count > 0 && (
                      <span className="rounded-full bg-primary/15 text-primary px-1 text-[10px] font-semibold">
                        {count > 99 ? '99+' : count}
                      </span>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>

        {/* Scrollable Notification Feed */}
        <div className="flex-1 min-h-0 max-h-[460px] overflow-y-auto custom-scrollbar divide-y divide-border">
          {isLoading ? (
            <div className="p-[var(--density-card-p,0.875rem)] space-y-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/5" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-2.5 w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-xs text-danger font-medium">Unable to load notifications.</p>
              <Button type="button" size="xs" variant="outline" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-6 px-4">
              <EmptyState
                icon={<AnimatedIcon name="notifications" size={28} />}
                title="You are all caught up"
                description={
                  activeTab === 'all'
                    ? 'No active notifications right now.'
                    : `No ${activeTab} notifications found.`
                }
              />
            </div>
          ) : (
            items.map((item) => {
              const catMeta = CATEGORY_META[item.category] || CATEGORY_META.system;
              const prioMeta = PRIORITY_META[item.priority] || PRIORITY_META.normal;
              const nav = resolveSafeNotificationNavigation(item, user);
              const isUnread = item.status === 'unread' || !item.isRead;

              return (
                <div
                  key={item.id}
                  data-icon-trigger="true"
                  className={cn(
                    'px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)] transition-colors hover:bg-muted/40',
                    isUnread ? 'bg-primary/[0.04]' : 'bg-card',
                    prioMeta.borderClass,
                  )}
                >
                  <div className="flex items-start gap-2.5">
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
                        <button
                          type="button"
                          onClick={() => {
                            if (isUnread) markRead.mutate(item.id);
                            setOpen(false);
                            navigate(`/notifications?id=${encodeURIComponent(item.id)}`);
                          }}
                          className="text-left text-[var(--density-text-body,0.8125rem)] font-semibold text-foreground leading-snug hover:text-primary transition-colors line-clamp-1"
                        >
                          {item.title}
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          {isUnread && (
                            <span
                              aria-label="Unread"
                              className="h-2 w-2 rounded-full bg-primary shrink-0"
                            />
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground leading-snug line-clamp-2">
                        {item.body}
                      </p>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground min-w-0">
                          <span className="truncate font-medium text-foreground/80">
                            {catMeta.shortLabel}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 shrink-0">
                            <Clock className="h-3 w-3" />
                            {formatRelativeNotificationTime(item.createdAt)}
                          </span>
                          {(item.priority === 'critical' || item.priority === 'high') && (
                            <Badge
                              variant={prioMeta.badgeVariant}
                              className="h-4 px-1 text-[10px] leading-none"
                            >
                              {prioMeta.label}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {nav.primaryAction && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              className="h-6 px-1.5 text-[11px] text-primary"
                              onClick={() => {
                                if (isUnread) markRead.mutate(item.id);
                                setOpen(false);
                                navigate(nav.primaryAction!.route);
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
                            onClick={() =>
                              isUnread ? markRead.mutate(item.id) : markUnread.mutate(item.id)
                            }
                          >
                            {isUnread ? (
                              <Check className="h-3 w-3 text-primary" />
                            ) : (
                              <MailOpen className="h-3 w-3 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xxs"
                            title="Dismiss"
                            aria-label="Dismiss notification"
                            onClick={() => dismiss.mutate(item.id)}
                          >
                            <X className="h-3 w-3 text-muted-foreground hover:text-danger" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-t border-border bg-card px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)]">
          <Link
            to="/notifications-settings"
            onClick={() => setOpen(false)}
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Notification Settings
          </Link>
          <Button
            type="button"
            variant="link"
            size="xs"
            asChild
            className="h-auto p-0 text-xs font-semibold text-primary"
          >
            <Link to="/notifications" onClick={() => setOpen(false)} className="inline-flex items-center gap-1">
              <span>View all notifications</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
