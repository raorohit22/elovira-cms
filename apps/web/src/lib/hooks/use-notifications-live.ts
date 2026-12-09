/**
 * @fileoverview Live Inbox Notifications React Query Hooks
 * @module lib/hooks/use-notifications-live
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';

export interface InboxNotification {
  id: string;
  recipientId: string;
  channel: string;
  title: string;
  body: string;
  isRead: boolean;
  metadata?: Record<string, string>;
  createdAt: string;
}

const NOTIF_KEY = ['notifications', 'inbox'] as const;

export function useInboxNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<InboxNotification[]>({
    queryKey: NOTIF_KEY,
    queryFn: () => apiClient.get<InboxNotification[]>('/notifications/inbox'),
    enabled: isAuthenticated,
    staleTime: 20_000,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.put(`/notifications/${id}/read`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTIF_KEY }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.put('/notifications/inbox/read-all', {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTIF_KEY }),
  });
}

export function useDismissNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/notifications/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: NOTIF_KEY }),
  });
}
