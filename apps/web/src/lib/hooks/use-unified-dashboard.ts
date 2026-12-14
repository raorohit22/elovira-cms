/**
 * @fileoverview React Query Hooks for Unified Enterprise Dashboard & Preferences
 * @module lib/hooks/use-unified-dashboard
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  DashboardFilterState,
  DashboardViewId,
  SaveDashboardPreferencesInput,
  UnifiedDashboardPreferences,
  UnifiedDashboardTelemetry,
} from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';
import { hasAnyPermission, hasPermission } from '@/lib/permissions';
import { useAuthStore } from '@/store/auth';

export interface DashboardBranchOption {
  id: string;
  name: string;
  code?: string;
}

export interface DashboardDepartmentOption {
  id: string;
  department_name?: string;
  name?: string;
}

function buildFilterSearchParams(filters: DashboardFilterState, view?: DashboardViewId): string {
  const params = new URLSearchParams();
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.branchId && filters.branchId !== 'all') params.set('branchId', filters.branchId);
  if (filters.departmentId && filters.departmentId !== 'all') params.set('departmentId', filters.departmentId);
  if (view) params.set('view', view);
  return params.toString();
}

export function useUnifiedDashboard(
  filters: DashboardFilterState,
  view: DashboardViewId = 'overview',
) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qs = buildFilterSearchParams(filters, view);

  return useQuery<UnifiedDashboardTelemetry>({
    queryKey: ['clinic', 'dashboard', 'unified', qs],
    queryFn: () => apiClient.get<UnifiedDashboardTelemetry>(`/clinic/dashboard/unified?${qs}`),
    enabled: isAuthenticated,
    staleTime: 25_000,
  });
}

export function useDashboardPreferences(viewId: DashboardViewId = 'overview') {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<UnifiedDashboardPreferences>({
    queryKey: ['clinic', 'dashboard', 'preferences', viewId],
    queryFn: () =>
      apiClient.get<UnifiedDashboardPreferences>(
        `/clinic/dashboard/preferences?view=${encodeURIComponent(viewId)}`,
      ),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useSaveDashboardPreferences() {
  const queryClient = useQueryClient();
  return useMutation<UnifiedDashboardPreferences, Error, SaveDashboardPreferencesInput>({
    mutationFn: (payload) =>
      apiClient.put<UnifiedDashboardPreferences>('/clinic/dashboard/preferences', payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['clinic', 'dashboard', 'preferences', data.viewId], data);
      queryClient.invalidateQueries({ queryKey: ['clinic', 'dashboard', 'preferences'] });
    },
  });
}

export function useResetDashboardPreferences() {
  const queryClient = useQueryClient();
  return useMutation<UnifiedDashboardPreferences, Error, DashboardViewId>({
    mutationFn: (viewId) =>
      apiClient.delete<UnifiedDashboardPreferences>(
        `/clinic/dashboard/preferences?view=${encodeURIComponent(viewId)}`,
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(['clinic', 'dashboard', 'preferences', data.viewId], data);
      queryClient.invalidateQueries({ queryKey: ['clinic', 'dashboard', 'preferences'] });
    },
  });
}

export function useDashboardBranchOptions() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canRead = hasAnyPermission(
    ['clinic:branches:read', 'clinic:doctor-portal:read', 'clinic:appointments:read'],
    user,
  );

  return useQuery<DashboardBranchOption[]>({
    queryKey: ['clinic', 'branches', 'dashboard-filter'],
    queryFn: () => apiClient.get<DashboardBranchOption[]>('/clinic/branches'),
    enabled: isAuthenticated && canRead,
    staleTime: 120_000,
  });
}

export function useDashboardDepartmentOptions() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const canRead = hasPermission('clinic:staff:read', user);

  return useQuery<DashboardDepartmentOption[]>({
    queryKey: ['clinic', 'departments', 'dashboard-filter'],
    queryFn: () => apiClient.get<DashboardDepartmentOption[]>('/clinic/departments'),
    enabled: isAuthenticated && canRead,
    staleTime: 120_000,
  });
}
