/**
 * @fileoverview Centralized Notification Center, Preferences & Admin Governance React Query Hooks
 * @module lib/hooks/use-notifications-live
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  NotificationBulkActionRequest,
  NotificationBulkActionResponse,
  NotificationCenterItem,
  NotificationDeliveryLogRecord,
  NotificationDeliveryStatus,
  NotificationEventRuleRecord,
  NotificationInboxQuery,
  NotificationInboxResponse,
  NotificationInboxSummary,
  NotificationPreferencesPayload,
  NotificationRetentionPolicy,
  NotificationRealtimeEvent,
  UpdateNotificationEventRuleRequest,
  UpdateNotificationPreferencesRequest,
} from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';

export type InboxNotification = NotificationCenterItem;

export const EMPTY_NOTIFICATION_SUMMARY: NotificationInboxSummary = {
  total: 0,
  unreadCount: 0,
  mentionsUnreadCount: 0,
  importantUnreadCount: 0,
  readCount: 0,
  archivedCount: 0,
};

export const NOTIF_KEYS = {
  all: ['notifications'] as const,
  summary: ['notifications', 'summary'] as const,
  inbox: ['notifications', 'inbox'] as const,
  center: (query: NotificationInboxQuery) => ['notifications', 'center', query] as const,
  detail: (id: string) => ['notifications', 'detail', id] as const,
  preferences: ['notifications', 'preferences'] as const,
  rules: ['notifications', 'rules'] as const,
  retention: ['notifications', 'retention'] as const,
  deliveries: (filters: { status?: string; channel?: string; limit?: number }) =>
    ['notifications', 'deliveries', filters] as const,
};

function buildInboxQueryString(q: NotificationInboxQuery): string {
  const params = new URLSearchParams();
  if (q.tab) params.set('tab', q.tab);
  if (q.status && q.status !== 'all') params.set('status', q.status);
  if (q.category && q.category !== 'all') params.set('category', q.category);
  if (q.priority && q.priority !== 'all') params.set('priority', q.priority);
  if (q.sourceModule) params.set('sourceModule', q.sourceModule);
  if (q.search?.trim()) params.set('search', q.search.trim());
  if (q.dateRange && q.dateRange !== 'all') params.set('dateRange', q.dateRange);
  if (q.from) params.set('from', q.from);
  if (q.to) params.set('to', q.to);
  if (q.sortBy) params.set('sortBy', q.sortBy);
  if (q.page) params.set('page', String(q.page));
  if (q.pageSize) params.set('pageSize', String(q.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function broadcastNotificationSync(event: NotificationRealtimeEvent): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel('elovira:notifications');
    channel.postMessage(event);
    channel.close();
  } catch {
    // Graceful no-op when BroadcastChannel is restricted
  }
}

/** Lightweight array view preserved for dashboard overview widgets (`MemberDashboardView`). */
export function useInboxNotifications(limit = 20) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationCenterItem[]>({
    queryKey: [...NOTIF_KEYS.inbox, limit],
    queryFn: async () => {
      const res = await apiClient.get<NotificationInboxResponse | NotificationCenterItem[]>(
        `/notifications/inbox?page=1&pageSize=${limit}`,
      );
      return Array.isArray(res) ? res : res.items || [];
    },
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

/** Full paginated Notification Center inbox query with filters, search, sorting & summary counts. */
export function useNotificationCenter(query: NotificationInboxQuery, enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationInboxResponse>({
    queryKey: NOTIF_KEYS.center(query),
    queryFn: () =>
      apiClient.get<NotificationInboxResponse>(`/notifications/inbox${buildInboxQueryString(query)}`),
    enabled: isAuthenticated && enabled,
    staleTime: 30_000,
  });
}

/** Fast live unread & category badge summary query synced by WebSocket & BroadcastChannel. */
export function useNotificationSummary() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationInboxSummary>({
    queryKey: NOTIF_KEYS.summary,
    queryFn: () => apiClient.get<NotificationInboxSummary>('/notifications/unread-count'),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useNotificationDetail(id: string | null) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationCenterItem>({
    queryKey: NOTIF_KEYS.detail(id || ''),
    queryFn: () => apiClient.get<NotificationCenterItem>(`/notifications/${encodeURIComponent(id!)}`),
    enabled: isAuthenticated && Boolean(id),
    retry: false,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.put<NotificationCenterItem>(`/notifications/${encodeURIComponent(id)}/read`, {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useMarkNotificationUnread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.put<NotificationCenterItem>(`/notifications/${encodeURIComponent(id)}/unread`, {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useArchiveNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.put<NotificationCenterItem>(`/notifications/${encodeURIComponent(id)}/archive`, {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.put<{ updatedCount: number; summary: NotificationInboxSummary }>('/notifications/inbox/read-all', {}),
    onSuccess: (res) => {
      if (res?.summary) qc.setQueryData(NOTIF_KEYS.summary, res.summary);
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useDismissNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/notifications/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useBulkNotificationAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: NotificationBulkActionRequest) =>
      apiClient.post<NotificationBulkActionResponse>('/notifications/bulk', payload),
    onSuccess: (res) => {
      if (res?.summary) qc.setQueryData(NOTIF_KEYS.summary, res.summary);
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.all });
    },
  });
}

export function useNotificationPreferences() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationPreferencesPayload>({
    queryKey: NOTIF_KEYS.preferences,
    queryFn: () => apiClient.get<NotificationPreferencesPayload>('/notifications/preferences'),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateNotificationPreferencesRequest) =>
      apiClient.put<NotificationPreferencesPayload>('/notifications/preferences', payload),
    onSuccess: (updated) => {
      qc.setQueryData(NOTIF_KEYS.preferences, updated);
    },
  });
}

export function useNotificationRules() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationEventRuleRecord[]>({
    queryKey: NOTIF_KEYS.rules,
    queryFn: () => apiClient.get<NotificationEventRuleRecord[]>('/notifications/rules'),
    enabled: isAuthenticated,
  });
}

export function useUpdateNotificationRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ eventKey, patch }: { eventKey: string; patch: UpdateNotificationEventRuleRequest }) =>
      apiClient.patch<NotificationEventRuleRecord>(`/notifications/rules/${encodeURIComponent(eventKey)}`, patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIF_KEYS.rules });
    },
  });
}

export function useNotificationRetentionPolicy() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<NotificationRetentionPolicy>({
    queryKey: NOTIF_KEYS.retention,
    queryFn: () => apiClient.get<NotificationRetentionPolicy>('/notifications/retention'),
    enabled: isAuthenticated,
  });
}

export function useUpdateNotificationRetentionPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<NotificationRetentionPolicy>) =>
      apiClient.put<NotificationRetentionPolicy>('/notifications/retention', payload),
    onSuccess: (updated) => {
      qc.setQueryData(NOTIF_KEYS.retention, updated);
    },
  });
}

export function useNotificationDeliveries(
  filters: { status?: NotificationDeliveryStatus | 'all'; channel?: string; limit?: number } = {},
) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qs = new URLSearchParams();
  if (filters.status && filters.status !== 'all') qs.set('status', filters.status);
  if (filters.channel && filters.channel !== 'all') qs.set('channel', filters.channel);
  qs.set('limit', String(filters.limit || 50));
  return useQuery<NotificationDeliveryLogRecord[]>({
    queryKey: NOTIF_KEYS.deliveries(filters),
    queryFn: () => apiClient.get<NotificationDeliveryLogRecord[]>(`/notifications/deliveries?${qs.toString()}`),
    enabled: isAuthenticated,
  });
}

export function useRetryNotificationDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (logId: string) =>
      apiClient.post<NotificationDeliveryLogRecord>(`/notifications/deliveries/${encodeURIComponent(logId)}/retry`, {}),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications', 'deliveries'] });
    },
  });
}
