/**
 * @fileoverview Fast Lock React Query Hooks & Mutations
 * @module features/fast-lock/hooks/useFastLock
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, type ApiError } from '@/lib/api-client';
import { useAuthStore, type AuthUser } from '@/store/auth';
import { useFastLockStore } from '@/store/fast-lock';
import { fastLockApi } from '../services/fast-lock-api';
import { broadcastFastLockEvent } from '../utils/fast-lock-sync';
import type {
  ChangeFastLockPinPayload,
  FastLockPolicy,
  FastLockReason,
  RecoverFastLockPayload,
  SetupFastLockPayload,
} from '../types/fast-lock';

export const FAST_LOCK_QUERY_KEYS = {
  status: ['iam', 'fast-lock', 'status'] as const,
  policy: ['iam', 'fast-lock', 'policy'] as const,
  audit: ['iam', 'fast-lock', 'audit'] as const,
};

export function useFastLockStatusQuery(enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: FAST_LOCK_QUERY_KEYS.status,
    queryFn: async () => {
      const status = await fastLockApi.getStatus();
      useFastLockStore.getState().applyServerStatus(status);
      return status;
    },
    enabled: Boolean(isAuthenticated && enabled),
    staleTime: 30_000,
    retry: false,
  });
}

export function useFastLockAuditQuery(enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLocked = useFastLockStore((s) => s.isLocked);
  return useQuery({
    queryKey: FAST_LOCK_QUERY_KEYS.audit,
    queryFn: () => fastLockApi.getAuditHistory(20),
    enabled: Boolean(isAuthenticated && !isLocked && enabled),
    staleTime: 30_000,
    retry: false,
  });
}

async function hydrateUnlockedUserIfNeeded() {
  const state = useAuthStore.getState();
  if (!state.user || state.user.permissions.length === 0) {
    try {
      const me = await apiClient.get<AuthUser>('/iam/me');
      useAuthStore.setState({
        user: me,
        availableTenants: me.availableTenants || state.availableTenants,
        isAuthenticated: true,
      });
    } catch {
      // Downstream queries will rehydrate via interceptor if needed
    }
  }
}

export function useLockSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reason: FastLockReason = 'MANUAL') => {
      const status = await fastLockApi.lock(reason);
      return status;
    },
    onSuccess: (status) => {
      useFastLockStore.getState().applyServerStatus(status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, status);
      broadcastFastLockEvent('LOCKED', status.displayUser.id, {
        tenantId: status.displayUser.tenantId,
        lockReason: status.lockReason,
      });
    },
  });
}

export function useVerifyPinMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pin: string) => fastLockApi.verifyPin(pin),
    onSuccess: async (res) => {
      useFastLockStore.getState().applyServerStatus(res.status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, res.status);
      await hydrateUnlockedUserIfNeeded();
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('UNLOCKED', res.status.displayUser.id, {
        tenantId: res.status.displayUser.tenantId,
      });
    },
    onError: (err: ApiError) => {
      if (typeof err.retryAfterSeconds === 'number' && err.retryAfterSeconds > 0) {
        useFastLockStore.getState().setRetryCountdown(err.retryAfterSeconds, err.isPinLockedOut);
      }
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.status });
    },
  });
}

export function useRecoverSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecoverFastLockPayload) => fastLockApi.recoverWithPassword(payload),
    onSuccess: async (res) => {
      useFastLockStore.getState().applyServerStatus(res.status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, res.status);
      await hydrateUnlockedUserIfNeeded();
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('UNLOCKED', res.status.displayUser.id, {
        tenantId: res.status.displayUser.tenantId,
      });
    },
  });
}

export function useSetupPinMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SetupFastLockPayload) => fastLockApi.setupPin(payload),
    onSuccess: (status) => {
      useFastLockStore.getState().applyServerStatus(status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, status);
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('STATUS_CHANGED', status.displayUser.id);
    },
  });
}

export function useChangePinMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangeFastLockPinPayload) => fastLockApi.changePin(payload),
    onSuccess: (status) => {
      useFastLockStore.getState().applyServerStatus(status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, status);
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('STATUS_CHANGED', status.displayUser.id);
    },
  });
}

export function useDisablePinMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (currentPassword: string) => fastLockApi.disablePin(currentPassword),
    onSuccess: (status) => {
      useFastLockStore.getState().applyServerStatus(status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, status);
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('STATUS_CHANGED', status.displayUser.id);
    },
  });
}

export function useUpdatePreferencesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { inactivityTimeoutMinutes?: number; lockOnTabHidden?: boolean }) =>
      fastLockApi.updatePreferences(payload),
    onSuccess: (status) => {
      useFastLockStore.getState().applyServerStatus(status);
      qc.setQueryData(FAST_LOCK_QUERY_KEYS.status, status);
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      broadcastFastLockEvent('STATUS_CHANGED', status.displayUser.id);
    },
  });
}

export function useUpdatePolicyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<FastLockPolicy>) => fastLockApi.updatePolicy(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.status });
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.policy });
      qc.invalidateQueries({ queryKey: FAST_LOCK_QUERY_KEYS.audit });
      const uid = useAuthStore.getState().user?.id;
      if (uid) broadcastFastLockEvent('STATUS_CHANGED', uid);
    },
  });
}
