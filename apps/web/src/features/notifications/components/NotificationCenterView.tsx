/**
 * @fileoverview Full Enterprise Notification Center Page Component (/notifications)
 * @module features/notifications/components/NotificationCenterView
 */

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  Archive,
  Bell,
  Check,
  CheckCheck,
  MailOpen,
  RefreshCw,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
} from '@elovira/ui';
import type {
  NotificationBulkAction,
  NotificationCategory,
  NotificationDateRangePreset,
  NotificationFeedTab,
  NotificationPriority,
  NotificationSortBy,
} from '@elovira/contracts';
import { PageHeader } from '@/components/common/PageHeader';
import { MasterDetailLayout } from '@/components/layout/MasterDetailLayout';
import {
  EMPTY_NOTIFICATION_SUMMARY,
  useArchiveNotification,
  useBulkNotificationAction,
  useDismissNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useMarkNotificationUnread,
  useNotificationCenter,
  useNotificationDetail,
} from '@/lib/hooks/use-notifications-live';
import { useAuthStore } from '@/store/auth';
import { groupNotifications } from '../utils/notification-presentation';
import { NotificationDetailPanel } from './NotificationDetailPanel';
import { NotificationFeedRow } from './NotificationFeedRow';

const CATEGORY_TABS: ReadonlyArray<{ value: NotificationFeedTab; label: string }> = [
  { value: 'all', label: 'All Notifications' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
  { value: 'mentions', label: 'Mentions' },
  { value: 'important', label: 'Important' },
  { value: 'archived', label: 'Archived' },
];

export function NotificationCenterView() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);

  const [tab, setTab] = useState<NotificationFeedTab>('all');
  const [category, setCategory] = useState<NotificationCategory | 'all'>('all');
  const [priority, setPriority] = useState<NotificationPriority | 'all'>('all');
  const [dateRange, setDateRange] = useState<NotificationDateRangePreset>('all');
  const [sortBy, setSortBy] = useState<NotificationSortBy>('newest');
  const [groupBy, setGroupBy] = useState<'date' | 'category'>('date');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(() => searchParams.get('id'));
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const query = useMemo(
    () => ({ tab, category, priority, dateRange, sortBy, search, page, pageSize: 25 }),
    [tab, category, priority, dateRange, sortBy, search, page],
  );

  const { data: feed, isLoading, isError, refetch } = useNotificationCenter(query);
  const { data: directDetail } = useNotificationDetail(activeId);

  const markRead = useMarkNotificationRead();
  const markUnread = useMarkNotificationUnread();
  const archive = useArchiveNotification();
  const dismiss = useDismissNotification();
  const markAllRead = useMarkAllNotificationsRead();
  const bulkAction = useBulkNotificationAction();

  const items = feed?.items || [];
  const summary = feed?.summary || EMPTY_NOTIFICATION_SUMMARY;
  const activeItem = items.find((i) => i.id === activeId) || directDetail || null;
  const grouped = useMemo(() => groupNotifications(items, groupBy), [items, groupBy]);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId && paramId !== activeId) {
      setActiveId(paramId);
    }
  }, [searchParams, activeId]);

  const hasActiveFilters =
    category !== 'all' || priority !== 'all' || dateRange !== 'all' || search.trim().length > 0;

  const resetFilters = () => {
    setCategory('all');
    setPriority('all');
    setDateRange('all');
    setSearch('');
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllOnPage = () => {
    if (selectedIds.size === items.length && items.length > 0) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(items.map((i) => i.id)));
  };

  const runBulk = async (action: NotificationBulkAction) => {
    if (selectedIds.size === 0) return;
    try {
      const res = await bulkAction.mutateAsync({ ids: Array.from(selectedIds), action });
      setSelectedIds(new Set());
      toast.success(`Updated ${res.updatedCount} notification(s)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk update failed');
    }
  };

  const openDetail = (itemId: string, isUnread: boolean) => {
    setActiveId(itemId);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('id', itemId);
      return next;
    });
    if (isUnread) markRead.mutate(itemId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileDrawerOpen(true);
    }
  };

  const closeDetail = () => {
    setActiveId(null);
    setMobileDrawerOpen(false);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('id');
      return next;
    });
  };

  const masterContent = (
    <Card className="overflow-hidden border-border shadow-xs">
      {/* Category Navigation Strip */}
      <div className="border-b border-border bg-muted/20 px-[var(--density-card-p,0.875rem)] py-2 overflow-x-auto">
        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as NotificationFeedTab);
            setPage(1);
            setSelectedIds(new Set());
          }}
        >
          <TabsList className="h-[var(--density-tabs-h,2rem)]">
            {CATEGORY_TABS.map((t) => {
              const badgeCount =
                t.value === 'unread'
                  ? summary.unreadCount
                  : t.value === 'mentions'
                    ? summary.mentionsUnreadCount
                    : t.value === 'important'
                      ? summary.importantUnreadCount
                      : t.value === 'archived'
                        ? summary.archivedCount
                        : summary.total;
              return (
                <TabsTrigger key={t.value} value={t.value} className="text-xs gap-1.5">
                  <span>{t.label}</span>
                  {badgeCount > 0 && (
                    <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="border-b border-border bg-card px-[var(--density-card-p,0.875rem)] py-[var(--density-toolbar-py,0.5rem)] flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search notifications, references, modules..."
            className="pl-8"
          />
        </div>

        <Select value={category} onValueChange={(v) => { setCategory(v as NotificationCategory | 'all'); setPage(1); }}>
          <SelectTrigger className="w-[155px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="clinical">Clinical</SelectItem>
            <SelectItem value="appointments">Appointments</SelectItem>
            <SelectItem value="finance">Finance</SelectItem>
            <SelectItem value="administration">Administration</SelectItem>
            <SelectItem value="communication">Communication</SelectItem>
            <SelectItem value="system">System & Security</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priority} onValueChange={(v) => { setPriority(v as NotificationPriority | 'all'); setPage(1); }}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select value={dateRange} onValueChange={(v) => { setDateRange(v as NotificationDateRangePreset); setPage(1); }}>
          <SelectTrigger className="w-[125px]">
            <SelectValue placeholder="Date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Dates</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as NotificationSortBy)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="priority">Highest Priority</SelectItem>
            <SelectItem value="unread_first">Unread First</SelectItem>
          </SelectContent>
        </Select>

        <Select value={groupBy} onValueChange={(v) => setGroupBy(v as 'date' | 'category')}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Group By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Group: Date</SelectItem>
            <SelectItem value="category">Group: Category</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="xs" onClick={resetFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Bulk Selection Bar */}
      <div className="border-b border-border bg-muted/30 px-[var(--density-card-p,0.875rem)] py-1.5 flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <Checkbox
            checked={items.length > 0 && selectedIds.size === items.length}
            onCheckedChange={toggleSelectAllOnPage}
          />
          <span>
            {selectedIds.size > 0 ? `${selectedIds.size} selected` : `Select all (${items.length})`}
          </span>
        </label>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button type="button" size="xs" variant="outline" onClick={() => void runBulk('mark_read')}>
              <Check className="h-3 w-3 mr-1" /> Mark Read
            </Button>
            <Button type="button" size="xs" variant="outline" onClick={() => void runBulk('mark_unread')}>
              <MailOpen className="h-3 w-3 mr-1" /> Mark Unread
            </Button>
            <Button type="button" size="xs" variant="outline" onClick={() => void runBulk('archive')}>
              <Archive className="h-3 w-3 mr-1" /> Archive
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              className="text-danger hover:text-danger"
              onClick={() => void runBulk('dismiss')}
            >
              <Trash2 className="h-3 w-3 mr-1" /> Dismiss
            </Button>
          </div>
        )}
      </div>

      {/* Feed Content */}
      {isLoading ? (
        <div className="p-[var(--density-card-p,0.875rem)] space-y-3">
          {[0, 1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-16 w-full rounded-sm" />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-danger">Failed to load notifications.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="py-10 px-4">
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title={hasActiveFilters ? 'No matching notifications' : 'No notifications here'}
            description={
              hasActiveFilters
                ? 'Try clearing or adjusting your active filters.'
                : 'Notifications triggered by clinical, operational, billing, and security activity appear here.'
            }
            action={
              hasActiveFilters ? (
                <Button type="button" size="sm" variant="outline" onClick={resetFilters}>
                  Reset Filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div>
          {grouped.map((group) => (
            <div key={group.groupLabel}>
              <div className="sticky top-0 z-10 border-b border-border bg-muted/40 px-[var(--density-card-p,0.875rem)] py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {group.groupLabel} ({group.items.length})
              </div>
              {group.items.map((item) => (
                <NotificationFeedRow
                  key={item.id}
                  item={item}
                  user={user}
                  selected={selectedIds.has(item.id)}
                  isActiveDetail={activeItem?.id === item.id}
                  onToggleSelect={toggleSelect}
                  onOpenDetail={(clicked) =>
                    openDetail(clicked.id, clicked.status === 'unread' || !clicked.isRead)
                  }
                  onMarkRead={(id) => markRead.mutate(id)}
                  onMarkUnread={(id) => markUnread.mutate(id)}
                  onArchive={(id) => archive.mutate(id)}
                  onDismiss={(id) => {
                    dismiss.mutate(id);
                    if (activeItem?.id === id) closeDetail();
                  }}
                  onNavigate={(route) => navigate(route)}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {feed && feed.total > 0 && (
        <div className="border-t border-border bg-card px-[var(--density-card-p,0.875rem)] py-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing {(feed.page - 1) * feed.pageSize + 1}–
            {Math.min(feed.page * feed.pageSize, feed.total)} of {feed.total}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={!feed.hasMore}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </Card>
  );

  return (
    <div className="space-y-[var(--density-section-gap,0.75rem)]">
      <PageHeader
        title="Notification Center"
        breadcrumb={[{ title: 'Home', path: '/' }, { title: 'Notification Center' }]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={summary.unreadCount === 0 || markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
            >
              <CheckCheck className="h-3.5 w-3.5 mr-1.5" />
              Mark All Read
            </Button>
            <Button type="button" variant="outline" size="sm" asChild>
              <Link to="/notifications-settings">
                <Settings className="h-3.5 w-3.5 mr-1.5" />
                Preferences
              </Link>
            </Button>
          </div>
        }
      >
        <p className="text-xs text-muted-foreground">
          {summary.unreadCount > 0
            ? `${summary.unreadCount} unread across your authorized clinic workflows`
            : 'All notifications reviewed'}
        </p>
      </PageHeader>

      <MasterDetailLayout
        master={masterContent}
        detail={
          activeItem ? (
            <NotificationDetailPanel
              item={activeItem}
              onMarkRead={(id) => markRead.mutate(id)}
              onMarkUnread={(id) => markUnread.mutate(id)}
              onArchive={(id) => archive.mutate(id)}
              onDismiss={(id) => {
                dismiss.mutate(id);
                closeDetail();
              }}
            />
          ) : undefined
        }
        detailTitle={activeItem?.title || 'Notification Details'}
        detailOpen={Boolean(activeItem)}
        onCloseDetail={closeDetail}
        defaultSplit="balanced"
      />

      {/* Mobile Detail Drawer */}
      <Sheet open={mobileDrawerOpen && Boolean(activeItem)} onOpenChange={setMobileDrawerOpen}>
        <SheetContent side="right" className="w-[92vw] sm:max-w-lg lg:hidden overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Notification Details</SheetTitle>
          </SheetHeader>
          {activeItem && (
            <div className="mt-4">
              <NotificationDetailPanel
                item={activeItem}
                onMarkRead={(id) => markRead.mutate(id)}
                onMarkUnread={(id) => markUnread.mutate(id)}
                onArchive={(id) => archive.mutate(id)}
                onDismiss={(id) => {
                  dismiss.mutate(id);
                  closeDetail();
                }}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
