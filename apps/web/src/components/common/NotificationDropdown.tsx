/**
 * Clinical Notification Dropdown Drawer Component
 *
 * Sticky header notification drawer wired to live PostgreSQL `/notifications/inbox`:
 * - Pulsing unread indicator badge when unread notifications exist
 * - Scrollable stream of inbox notifications with mark-read and dismiss mutations
 *
 * @module components/common/NotificationDropdown
 */

import {
  Avatar,
  AvatarFallback,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Button,
} from "@elovira/ui";
import { Bell, CheckCheck, Clock, X } from "lucide-react";
import { Link } from "react-router";
import {
  useDismissNotification,
  useInboxNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "@/lib/hooks/use-notifications-live";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60_000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function getInitials(title: string): string {
  return title
    .split(/\s+/)
    .map((p) => p[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "EL";
}

export function NotificationDropdown() {
  const { data: notifications = [], isLoading } = useInboxNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const dismiss = useDismissNotification();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          data-title="Notifications"
          className="relative border border-[var(--topbar-control-border)] bg-[var(--topbar-control-bg)] text-[var(--topbar-fg)] hover:bg-[var(--topbar-hover-bg)] hover:text-[var(--topbar-hover-fg)] transition-colors"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-0 top-0 block h-2 w-2 rounded-full bg-danger ring-2 ring-[var(--topbar-bg)] animate-pulse" />
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[300px] sm:w-[350px] p-0 bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-foreground)] overflow-hidden group"
      >
        <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <h6 className="m-0 text-base font-semibold text-[var(--color-foreground)]">
            Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
          </h6>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="link"
              size="xs"
              onClick={() => markAllRead.mutate()}
              className="h-auto p-0 text-xs"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </Button>
          )}
        </div>

        <div className="max-h-[300px] overflow-y-auto">
          {isLoading ? (
            <div className="p-6 text-center text-xs text-[var(--color-muted-foreground)]">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--color-muted-foreground)]">
              You are all caught up. No notifications.
            </div>
          ) : (
            notifications.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className="p-4 border-b border-[var(--color-border)] last:border-b-0 rounded-none flex items-start gap-3 cursor-pointer focus:bg-[var(--color-muted)] hover:bg-[var(--color-muted)]"
                onClick={() => {
                  if (!item.isRead) markRead.mutate(item.id);
                }}
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {getInitials(item.title)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-foreground)] leading-tight truncate">
                    {item.title}
                  </p>
                  <p className="text-[13px] text-[var(--color-muted-foreground)] leading-snug">
                    {item.body}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs flex items-center text-[var(--color-muted-foreground)]">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatRelativeTime(item.createdAt)}
                    </span>
                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xxs"
                          className="h-4 w-4 rounded-full p-0 hover:bg-danger/10"
                          title="Mark as Read"
                          aria-label="Mark as Read"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            markRead.mutate(item.id);
                          }}
                        >
                          <span className="h-2 w-2 rounded-full bg-danger" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xxs"
                        className="h-5 w-5 text-[var(--color-muted-foreground)] hover:text-danger"
                        title="Dismiss"
                        aria-label="Dismiss notification"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          dismiss.mutate(item.id);
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        <div className="p-2 text-center border-t border-[var(--color-border)] bg-[var(--color-card)] rounded-b-md">
          <Link
            to="/notifications-settings"
            className="text-sm text-primary underline hover:text-primary/80 transition-colors"
          >
            Notification Settings
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
