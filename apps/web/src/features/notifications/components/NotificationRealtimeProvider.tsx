/**
 * @fileoverview Single-Connection Real-Time WebSocket & Multi-Tab Sync Provider
 * @module features/notifications/components/NotificationRealtimeProvider
 */

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type {
  NotificationRealtimeEvent,
  NotificationRealtimeTicketResponse,
} from '@elovira/contracts';
import { toast } from '@elovira/ui';
import { apiClient, resolveWebSocketUrl } from '@/lib/api-client';
import {
  NOTIF_KEYS,
  broadcastNotificationSync,
} from '@/lib/hooks/use-notifications-live';
import { useAuthStore } from '@/store/auth';

const INITIAL_RETRY_MS = 1_500;
const MAX_RETRY_MS = 30_000;

export function NotificationRealtimeProvider() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);
  const tenantId = useAuthStore((s) => s.user?.tenantId);
  const selectedBranchId = useAuthStore((s) => s.selectedBranchId);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const retryAttemptRef = useRef(0);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    let closedByCleanup = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let channel: BroadcastChannel | null = null;

    const applyRealtimeEvent = (evt: NotificationRealtimeEvent, fromBroadcast = false) => {
      if (evt.summary) {
        queryClient.setQueryData(NOTIF_KEYS.summary, evt.summary);
      }

      if (evt.type !== 'notification.connected') {
        void queryClient.invalidateQueries({ queryKey: ['notifications', 'center'] });
        void queryClient.invalidateQueries({ queryKey: ['notifications', 'inbox'] });
        void queryClient.invalidateQueries({ queryKey: ['notifications', 'detail'] });
      }

      if (!fromBroadcast) {
        broadcastNotificationSync(evt);
        if (
          evt.type === 'notification.created' &&
          (evt.notification.priority === 'critical' || evt.notification.priority === 'high')
        ) {
          const primaryRoute = evt.notification.actionMetadata?.primaryAction?.route || '/notifications';
          const notifyFn = evt.notification.priority === 'critical' ? toast.error : toast.info;
          notifyFn(evt.notification.title, {
            description: evt.notification.body,
            action: {
              label: evt.notification.actionMetadata?.primaryAction?.label || 'View',
              onClick: () => navigate(primaryRoute),
            },
          });
        }
      }
    };

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('elovira:notifications');
        channel.onmessage = (msg: MessageEvent<NotificationRealtimeEvent>) => {
          if (msg.data && msg.data.userId === userId) {
            applyRealtimeEvent(msg.data, true);
          }
        };
      } catch {
        channel = null;
      }
    }

    const connect = async () => {
      if (closedByCleanup) return;
      try {
        const ticketRes = await apiClient.post<NotificationRealtimeTicketResponse>(
          '/notifications/realtime-ticket',
          {},
        );
        if (closedByCleanup || !ticketRes?.ticket) return;

        const wsUrl = resolveWebSocketUrl(
          `${ticketRes.wsPath || '/ws/notifications'}?ticket=${encodeURIComponent(ticketRes.ticket)}`,
        );
        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          retryAttemptRef.current = 0;
        };

        socket.onmessage = (event) => {
          try {
            const parsed = JSON.parse(String(event.data)) as NotificationRealtimeEvent;
            applyRealtimeEvent(parsed, false);
          } catch {
            // Ignore malformed socket frames
          }
        };

        socket.onclose = (closeEvent) => {
          socket = null;
          if (closedByCleanup || closeEvent.code === 4001 || closeEvent.code === 4003) {
            return;
          }
          scheduleReconnect();
        };

        socket.onerror = () => {
          socket?.close();
        };
      } catch {
        if (!closedByCleanup) {
          scheduleReconnect();
        }
      }
    };

    const scheduleReconnect = () => {
      if (closedByCleanup || reconnectTimer) return;
      const attempt = retryAttemptRef.current;
      retryAttemptRef.current = Math.min(attempt + 1, 6);
      const jitter = Math.floor(Math.random() * 400);
      const delay = Math.min(INITIAL_RETRY_MS * Math.pow(2, attempt), MAX_RETRY_MS) + jitter;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void connect();
      }, delay);
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible' && !socket && !closedByCleanup) {
        void queryClient.invalidateQueries({ queryKey: NOTIF_KEYS.summary });
        void connect();
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityOrFocus);
    void connect();

    return () => {
      closedByCleanup = true;
      window.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (socket) {
        socket.close(1000, 'Session context updated');
        socket = null;
      }
      channel?.close();
    };
  }, [isAuthenticated, userId, tenantId, selectedBranchId, queryClient, navigate]);

  return null;
}
