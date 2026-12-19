/**
 * @fileoverview React Query Hooks & Mutations for Administration -> Security Center
 * @module features/security/hooks/useSecurityCenter
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { securityApi } from '../services/security-api';
import type {
  CreateIpRulePayload,
  InvestigationStatus,
  SecurityAccessPolicy,
  SecurityDetectionRule,
  SecurityGlobalSettings,
} from '../types/security';

export const SECURITY_KEYS = {
  all: ['security'] as const,
  dashboard: ['security', 'dashboard'] as const,
  users: (params?: unknown) => ['security', 'users', params] as const,
  profile: (userId: string) => ['security', 'profile', userId] as const,
  activity: (params?: unknown) => ['security', 'activity', params] as const,
  userActivity: (userId: string, params?: unknown) => ['security', 'user-activity', userId, params] as const,
  ipRules: (includeInactive: boolean) => ['security', 'ip-rules', includeInactive] as const,
  networks: ['security', 'networks'] as const,
  policies: ['security', 'policies'] as const,
  devices: (userId?: string) => ['security', 'devices', userId] as const,
  events: (params?: unknown) => ['security', 'events', params] as const,
  detectionRules: ['security', 'detection-rules'] as const,
  audit: ['security', 'audit'] as const,
};

export function useSecurityDashboardQuery() {
  return useQuery({
    queryKey: SECURITY_KEYS.dashboard,
    queryFn: () => securityApi.getDashboard(),
    staleTime: 20_000,
  });
}

export function useSecurityUsersQuery(params?: { search?: string; status?: string; branchId?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: SECURITY_KEYS.users(params),
    queryFn: () => securityApi.listUsers(params),
    staleTime: 15_000,
  });
}

export function useUserSecurityProfileQuery(userId: string | null) {
  return useQuery({
    queryKey: SECURITY_KEYS.profile(userId || ''),
    queryFn: () => securityApi.getUserProfile(userId!),
    enabled: Boolean(userId),
    staleTime: 10_000,
  });
}

export function useUserActivityQuery(
  userId: string | null,
  params?: { ipAddress?: string; eventType?: string; status?: string; from?: string; to?: string; page?: number; limit?: number },
) {
  return useQuery({
    queryKey: SECURITY_KEYS.userActivity(userId || '', params),
    queryFn: () => securityApi.getUserActivity(userId!, params),
    enabled: Boolean(userId),
    staleTime: 10_000,
  });
}

export function useGlobalActivityQuery(params?: {
  userId?: string;
  ipAddress?: string;
  eventType?: string;
  status?: string;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: SECURITY_KEYS.activity(params),
    queryFn: () => securityApi.listActivity(params),
    staleTime: 15_000,
  });
}

export function useIpRulesQuery(includeInactive = true) {
  return useQuery({
    queryKey: SECURITY_KEYS.ipRules(includeInactive),
    queryFn: () => securityApi.listIpRules(includeInactive),
    staleTime: 15_000,
  });
}

export function useTrustedNetworksQuery() {
  return useQuery({
    queryKey: SECURITY_KEYS.networks,
    queryFn: () => securityApi.listTrustedNetworks(),
    staleTime: 15_000,
  });
}

export function useSecurityPoliciesQuery() {
  return useQuery({
    queryKey: SECURITY_KEYS.policies,
    queryFn: () => securityApi.getPolicies(),
    staleTime: 20_000,
  });
}

export function useSecurityDevicesQuery(userId?: string) {
  return useQuery({
    queryKey: SECURITY_KEYS.devices(userId),
    queryFn: () => securityApi.listDevices(userId),
    staleTime: 15_000,
  });
}

export function useSecurityEventsQuery(params?: { severity?: string; status?: string }) {
  return useQuery({
    queryKey: SECURITY_KEYS.events(params),
    queryFn: () => securityApi.listEvents(params),
    staleTime: 15_000,
  });
}

export function useDetectionRulesQuery() {
  return useQuery({
    queryKey: SECURITY_KEYS.detectionRules,
    queryFn: () => securityApi.listDetectionRules(),
    staleTime: 30_000,
  });
}

export function useSecurityAuditQuery() {
  return useQuery({
    queryKey: SECURITY_KEYS.audit,
    queryFn: () => securityApi.listAuditLogs(),
    staleTime: 20_000,
  });
}

export function useSecurityMutations() {
  const qc = useQueryClient();
  const refreshAll = () => {
    void qc.invalidateQueries({ queryKey: SECURITY_KEYS.all });
  };

  return {
    createIpRule: useMutation({
      mutationFn: (payload: CreateIpRulePayload) => securityApi.createIpRule(payload),
      onSuccess: refreshAll,
    }),
    updateIpRule: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateIpRulePayload> & { approve?: boolean } }) =>
        securityApi.updateIpRule(id, payload),
      onSuccess: refreshAll,
    }),
    unblockIpRule: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) => securityApi.unblockIpRule(id, reason),
      onSuccess: refreshAll,
    }),
    deleteIpRule: useMutation({
      mutationFn: (id: string) => securityApi.deleteIpRule(id),
      onSuccess: refreshAll,
    }),
    createTrustedNetwork: useMutation({
      mutationFn: (payload: CreateIpRulePayload) => securityApi.createTrustedNetwork(payload),
      onSuccess: refreshAll,
    }),
    updateGlobalSettings: useMutation({
      mutationFn: (payload: Partial<SecurityGlobalSettings>) => securityApi.updateGlobalSettings(payload),
      onSuccess: refreshAll,
    }),
    createPolicy: useMutation({
      mutationFn: (payload: Partial<SecurityAccessPolicy> & { name: string; effect: SecurityAccessPolicy['effect'] }) =>
        securityApi.createPolicy(payload),
      onSuccess: refreshAll,
    }),
    updatePolicy: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<SecurityAccessPolicy> }) =>
        securityApi.updatePolicy(id, payload),
      onSuccess: refreshAll,
    }),
    deletePolicy: useMutation({
      mutationFn: (id: string) => securityApi.deletePolicy(id),
      onSuccess: refreshAll,
    }),
    trustDevice: useMutation({
      mutationFn: ({ id, trusted }: { id: string; trusted: boolean }) =>
        trusted ? securityApi.trustDevice(id) : securityApi.untrustDevice(id),
      onSuccess: refreshAll,
    }),
    removeDevice: useMutation({
      mutationFn: (id: string) => securityApi.removeDevice(id),
      onSuccess: refreshAll,
    }),
    investigateEvent: useMutation({
      mutationFn: ({ id, status, notes }: { id: string; status: InvestigationStatus; notes?: string }) =>
        securityApi.investigateEvent(id, status, notes),
      onSuccess: refreshAll,
    }),
    updateDetectionRule: useMutation({
      mutationFn: ({ ruleKey, payload }: { ruleKey: string; payload: Partial<SecurityDetectionRule> }) =>
        securityApi.updateDetectionRule(ruleKey, payload),
      onSuccess: refreshAll,
    }),
    suspendUser: useMutation({
      mutationFn: ({ userId, payload }: { userId: string; payload: { reason: string; expiresAt?: string; permanentDeactivate?: boolean } }) =>
        securityApi.suspendUser(userId, payload),
      onSuccess: refreshAll,
    }),
    restoreUser: useMutation({
      mutationFn: ({ userId, reason }: { userId: string; reason: string }) => securityApi.restoreUser(userId, reason),
      onSuccess: refreshAll,
    }),
    unlockUser: useMutation({
      mutationFn: ({ userId, reason }: { userId: string; reason: string }) => securityApi.unlockUser(userId, reason),
      onSuccess: refreshAll,
    }),
    forcePasswordReset: useMutation({
      mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
        securityApi.forcePasswordReset(userId, reason),
      onSuccess: refreshAll,
    }),
    revokeAllUserSessions: useMutation({
      mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
        securityApi.revokeAllUserSessions(userId, reason),
      onSuccess: refreshAll,
    }),
    revokeSession: useMutation({
      mutationFn: ({ sid, reason }: { sid: string; reason?: string }) => securityApi.revokeSession(sid, reason),
      onSuccess: refreshAll,
    }),
  };
}
