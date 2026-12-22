/**
 * @fileoverview Shared IAM Self-Profile & Active Sessions React Query Hooks
 * @module lib/hooks/use-iam-profile
 */

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore, type AuthUser } from '@/store/auth';

export interface EnrichedAuthUser extends AuthUser {
  firstName?: string;
  lastName?: string;
  profile?: Record<string, unknown>;
}

export interface UserDeviceSession {
  id: string;
  device: string;
  location: string;
  ipAddress: string;
  lastActive: string;
  isCurrent: boolean;
}

export function useMyProfile() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<EnrichedAuthUser>({
    queryKey: ['iam', 'me'],
    queryFn: async () => {
      const me = await apiClient.get<EnrichedAuthUser>('/iam/me');
      useAuthStore.setState((state) => ({
        user: state.user
          ? {
              ...state.user,
              fullName: me.fullName || state.user.fullName,
              roles: me.roles || state.user.roles,
              roleDetails: me.roleDetails ?? state.user.roleDetails,
              permissions: me.permissions || state.user.permissions,
            }
          : state.user,
      }));
      return me;
    },
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useUpdateMyProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      firstName?: string;
      lastName?: string;
      fullName?: string;
      metadata?: Record<string, unknown>;
    }) => apiClient.patch<EnrichedAuthUser>('/iam/me', payload),
    onSuccess: (updated) => {
      qc.setQueryData(['iam', 'me'], updated);
      qc.invalidateQueries({ queryKey: ['iam', 'me'] });
      useAuthStore.setState((state) => ({
        user: state.user
          ? {
              ...state.user,
              fullName: updated.fullName,
              roles: updated.roles ?? state.user.roles,
              roleDetails: updated.roleDetails ?? state.user.roleDetails,
            }
          : state.user,
      }));
    },
  });
}

export function useMySessions() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<UserDeviceSession[]>({
    queryKey: ['iam', 'me', 'sessions'],
    queryFn: () => apiClient.get<UserDeviceSession[]>('/iam/me/sessions'),
    enabled: isAuthenticated,
  });
}

export function useRevokeMySession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => apiClient.delete(`/iam/me/sessions/${sessionId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam', 'me', 'sessions'] }),
  });
}

export function useLogoutAllSessions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.post('/iam/me/sessions/logout-all', {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam', 'me', 'sessions'] }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      apiClient.post('/iam/change-password', payload),
  });
}

export function useProfilePreference<T extends Record<string, unknown>>(
  metaKey: string,
  defaults: T,
) {
  const { data: me, isLoading } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const saved = me?.profile?.[metaKey] as Partial<T> | undefined;
  const value: T = useMemo(
    () => ({ ...defaults, ...saved }),
    [defaults, saved],
  );
  const save = (next: T) =>
    updateProfile.mutateAsync({ metadata: { [metaKey]: next } });
  return { value, isLoading, isSaving: updateProfile.isPending, save, me };
}
