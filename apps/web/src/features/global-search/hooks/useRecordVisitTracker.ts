/**
 * @fileoverview Entity Visit Recorder Hook for Search "Recently Viewed"
 * @module features/global-search/hooks/useRecordVisitTracker
 */

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { RecordSearchVisitPayload } from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';

/**
 * Records an entity detail visit once per unique `(entityType, entityId)` session view
 * so the Global Search "Recently Viewed" feed reflects real user activity without duplicate posts.
 */
export function useRecordVisitTracker(
  payload: RecordSearchVisitPayload | null | undefined,
  enabled = true,
): void {
  const queryClient = useQueryClient();
  const recordedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enabled || !payload?.entityId || !payload.title) return;
    const key = `${payload.entityType}:${payload.entityId}`;
    if (recordedKeysRef.current.has(key)) return;
    recordedKeysRef.current.add(key);

    let cancelled = false;
    void apiClient
      .post('/search/recent-view', payload)
      .then(() => {
        if (!cancelled) {
          void queryClient.invalidateQueries({ queryKey: ['global-search-recent'] });
        }
      })
      .catch(() => {
        // Telemetry write failure must never disrupt clinical page rendering
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, payload, queryClient]);
}
