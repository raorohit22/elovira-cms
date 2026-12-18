/**
 * @fileoverview Fast Lock REST API Repository Layer
 * @module features/fast-lock/services/fast-lock-api
 */

import { apiClient } from '@/lib/api-client';
import type {
  ChangeFastLockPinPayload,
  FastLockAuditEntry,
  FastLockPolicy,
  FastLockPublicStatus,
  FastLockReason,
  FastLockUnlockResponse,
  RecoverFastLockPayload,
  SetupFastLockPayload,
} from '../types/fast-lock';

export const fastLockApi = {
  getStatus: (): Promise<FastLockPublicStatus> =>
    apiClient.get<FastLockPublicStatus>('/iam/fast-lock/status'),

  lock: (reason: FastLockReason = 'MANUAL'): Promise<FastLockPublicStatus> =>
    apiClient.post<FastLockPublicStatus>('/iam/fast-lock/lock', { reason }),

  verifyPin: (pin: string): Promise<FastLockUnlockResponse> =>
    apiClient.post<FastLockUnlockResponse>('/iam/fast-lock/verify', { pin }),

  recoverWithPassword: (payload: RecoverFastLockPayload): Promise<FastLockUnlockResponse> =>
    apiClient.post<FastLockUnlockResponse>('/iam/fast-lock/recovery', payload),

  setupPin: (payload: SetupFastLockPayload): Promise<FastLockPublicStatus> =>
    apiClient.post<FastLockPublicStatus>('/iam/fast-lock/setup', payload),

  changePin: (payload: ChangeFastLockPinPayload): Promise<FastLockPublicStatus> =>
    apiClient.post<FastLockPublicStatus>('/iam/fast-lock/change-pin', payload),

  disablePin: (currentPassword: string): Promise<FastLockPublicStatus> =>
    apiClient.post<FastLockPublicStatus>('/iam/fast-lock/disable', { currentPassword }),

  updatePreferences: (payload: {
    inactivityTimeoutMinutes?: number;
    lockOnTabHidden?: boolean;
  }): Promise<FastLockPublicStatus> =>
    apiClient.patch<FastLockPublicStatus>('/iam/fast-lock/preferences', payload),

  getPolicy: (): Promise<FastLockPolicy> =>
    apiClient.get<FastLockPolicy>('/iam/fast-lock/policy'),

  updatePolicy: (payload: Partial<FastLockPolicy>): Promise<FastLockPolicy> =>
    apiClient.put<FastLockPolicy>('/iam/fast-lock/policy', payload),

  getAuditHistory: (limit = 20): Promise<FastLockAuditEntry[]> =>
    apiClient.get<FastLockAuditEntry[]>(`/iam/fast-lock/audit?limit=${limit}`),
};
