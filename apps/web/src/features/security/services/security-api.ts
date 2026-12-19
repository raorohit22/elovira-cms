/**
 * @fileoverview Enterprise Security Center API Client Service
 * @module features/security/services/security-api
 */

import { apiClient, downloadProtectedFile } from '@/lib/api-client';
import type {
  CreateIpRulePayload,
  InvestigationStatus,
  IpImpactPreview,
  IpRuleItem,
  LoginActivityEvent,
  RegisteredDeviceItem,
  SecurityAccessPolicy,
  SecurityAuditLogItem,
  SecurityDashboardSummary,
  SecurityDetectionRule,
  SecurityEventItem,
  SecurityGlobalSettings,
  UserSecurityProfile,
  UserSecurityRow,
} from '../types/security';

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') search.set(k, String(v));
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}

export const securityApi = {
  getDashboard: () => apiClient.get<SecurityDashboardSummary>('/security/dashboard'),

  listUsers: (params?: { search?: string; status?: string; branchId?: string; page?: number; limit?: number }) =>
    apiClient.get<{ items: UserSecurityRow[]; total: number }>(`/security/users${qs(params || {})}`),

  getUserProfile: (userId: string) =>
    apiClient.get<UserSecurityProfile>(`/security/users/${userId}/security-profile`),

  getUserActivity: (
    userId: string,
    params?: { ipAddress?: string; eventType?: string; status?: string; from?: string; to?: string; page?: number; limit?: number },
  ) => apiClient.get<{ items: LoginActivityEvent[]; total: number }>(`/security/users/${userId}/activity${qs(params || {})}`),

  listActivity: (params?: {
    userId?: string;
    ipAddress?: string;
    eventType?: string;
    status?: string;
    search?: string;
    branchId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<{ items: LoginActivityEvent[]; total: number }>(`/security/activity${qs(params || {})}`),

  listIpRules: (includeInactive = true) =>
    apiClient.get<IpRuleItem[]>(`/security/ip-rules${qs({ includeInactive })}`),

  previewIpImpact: (payload: { ipAddress: string; scope?: string; targetUserId?: string; targetBranchId?: string }) =>
    apiClient.post<IpImpactPreview>('/security/ip-rules/preview-impact', payload),

  createIpRule: (payload: CreateIpRulePayload) =>
    apiClient.post<IpRuleItem>('/security/ip-rules', payload),

  updateIpRule: (id: string, payload: Partial<CreateIpRulePayload> & { approve?: boolean }) =>
    apiClient.patch<IpRuleItem>(`/security/ip-rules/${id}`, payload),

  unblockIpRule: (id: string, reason: string) =>
    apiClient.post<IpRuleItem>(`/security/ip-rules/${id}/unblock`, { reason }),

  deleteIpRule: (id: string) => apiClient.delete(`/security/ip-rules/${id}`),

  listTrustedNetworks: () => apiClient.get<IpRuleItem[]>('/security/networks'),

  createTrustedNetwork: (payload: CreateIpRulePayload) =>
    apiClient.post<IpRuleItem>('/security/networks', payload),

  getPolicies: () =>
    apiClient.get<{ globalSettings: SecurityGlobalSettings; rules: SecurityAccessPolicy[] }>('/security/policies'),

  updateGlobalSettings: (payload: Partial<SecurityGlobalSettings>) =>
    apiClient.put<SecurityGlobalSettings>('/security/policies/global', payload),

  createPolicy: (payload: Partial<SecurityAccessPolicy> & { name: string; effect: SecurityAccessPolicy['effect'] }) =>
    apiClient.post<SecurityAccessPolicy>('/security/policies', payload),

  updatePolicy: (id: string, payload: Partial<SecurityAccessPolicy>) =>
    apiClient.patch<SecurityAccessPolicy>(`/security/policies/${id}`, payload),

  deletePolicy: (id: string) => apiClient.delete(`/security/policies/${id}`),

  listDevices: (userId?: string) =>
    apiClient.get<RegisteredDeviceItem[]>(`/security/devices${qs({ userId })}`),

  trustDevice: (id: string) => apiClient.post<RegisteredDeviceItem>(`/security/devices/${id}/trust`, {}),

  untrustDevice: (id: string) => apiClient.post<RegisteredDeviceItem>(`/security/devices/${id}/untrust`, {}),

  removeDevice: (id: string) => apiClient.delete(`/security/devices/${id}`),

  listEvents: (params?: { severity?: string; status?: string }) =>
    apiClient.get<SecurityEventItem[]>(`/security/events${qs(params || {})}`),

  investigateEvent: (id: string, investigationStatus: InvestigationStatus, investigationNotes?: string) =>
    apiClient.patch<SecurityEventItem>(`/security/events/${id}/investigate`, {
      investigationStatus,
      investigationNotes,
    }),

  listDetectionRules: () => apiClient.get<SecurityDetectionRule[]>('/security/detection-rules'),

  updateDetectionRule: (ruleKey: string, payload: Partial<SecurityDetectionRule>) =>
    apiClient.put<SecurityDetectionRule>(`/security/detection-rules/${ruleKey}`, payload),

  suspendUser: (userId: string, payload: { reason: string; expiresAt?: string; permanentDeactivate?: boolean }) =>
    apiClient.post(`/security/users/${userId}/suspend`, payload),

  restoreUser: (userId: string, reason: string) =>
    apiClient.post(`/security/users/${userId}/restore`, { reason }),

  unlockUser: (userId: string, reason: string) =>
    apiClient.post(`/security/users/${userId}/unlock`, { reason }),

  forcePasswordReset: (userId: string, reason: string) =>
    apiClient.post(`/security/users/${userId}/force-password-reset`, { reason }),

  revokeAllUserSessions: (userId: string, reason: string) =>
    apiClient.post(`/security/users/${userId}/revoke-sessions`, { reason }),

  revokeSession: (sid: string, reason = 'Terminated by security administrator') =>
    apiClient.delete(`/security/sessions/${sid}${qs({ reason })}`),

  listAuditLogs: () => apiClient.get<SecurityAuditLogItem[]>('/security/audit'),

  exportAuditCsv: () => downloadProtectedFile('/security/audit/export', 'elovira-security-audit.csv'),
};
