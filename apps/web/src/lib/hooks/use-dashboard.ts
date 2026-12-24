/**
 * @fileoverview Dashboard data hooks
 * @module lib/hooks/use-dashboard
 * @description React Query hooks for dashboard statistics and summary data.
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { AuthUser } from '@/store/auth';

/** Dashboard summary stats */
export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  totalRevenue: number;
  pendingBills: number;
  activeStaff: number;
}

/** Activity log entry from audit or collaboration module */
export interface ActivityEntry {
  id: string;
  action: string;
  actor: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

/** Fetch the authenticated user's profile */
export function useCurrentUser() {
  return useQuery<AuthUser>({
    queryKey: ['iam', 'me'],
    queryFn: () => apiClient.get<AuthUser>('/iam/me'),
  });
}

/** Fetch recent activity across the system */
export function useRecentActivity(limit = 10) {
  return useQuery<ActivityEntry[]>({
    queryKey: ['collaboration', 'activity', limit],
    queryFn: () => apiClient.get<ActivityEntry[]>(`/collaboration/activity?limit=${limit}`),
  });
}

/** Fetch system health status */
export function useHealthCheck() {
  return useQuery<{ status: string }>({
    queryKey: ['health'],
    queryFn: () => apiClient.get<{ status: string }>('/health/liveness'),
    staleTime: 60_000,
  });
}
