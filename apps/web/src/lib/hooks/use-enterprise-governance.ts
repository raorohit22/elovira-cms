/**
 * @fileoverview React Query Hooks for ABAC, ReBAC, Access Simulator, Audit Logs & Break-Glass
 * @module lib/hooks/use-enterprise-governance
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { DataScope } from './use-enterprise-iam';

export interface ResourceRelationship {
  id: string;
  subjectType: 'USER' | 'PRACTITIONER' | 'DEPARTMENT';
  subjectId: string;
  subjectName?: string;
  relation: string;
  resourceType: string;
  resourceId: string;
  resourceName?: string;
  validUntil?: string | null;
  isActive: boolean;
}

export interface AbacPolicy {
  id: string;
  name: string;
  description?: string;
  effect: 'ALLOW' | 'DENY';
  permissions: string[];
  conditionExpr: Record<string, unknown>;
  priority: number;
  isActive: boolean;
}

export interface BreakGlassSession {
  id: string;
  userId: string;
  userName?: string;
  patientId: string;
  patientName?: string;
  branchId?: string | null;
  emergencyCategory: string;
  reason: string;
  activatedAt: string;
  expiresAt: string;
  revokedAt?: string | null;
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  reviewStatus: 'PENDING_REVIEW' | 'APPROVED' | 'FLAGGED';
  reviewNotes?: string | null;
}

export interface AccessSimulationResult {
  allowed: boolean;
  decisionCode: string;
  reason: string;
  matchedRoles: string[];
  matchedRoleNames?: string[];
  inheritanceChain: string[];
  inheritanceChainNames?: string[];
  dataScopeApplied: DataScope;
  matchedOverrideId?: string;
  matchedDelegationId?: string;
  matchedAbacPolicy?: string;
  breakGlassSessionId?: string;
}

export function useRelationships() {
  return useQuery<ResourceRelationship[]>({
    queryKey: ['iam-relationships'],
    queryFn: () => apiClient.get<ResourceRelationship[]>('/iam/relationships'),
  });
}

export function useUpsertRelationship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { subjectType: 'USER' | 'PRACTITIONER' | 'DEPARTMENT'; subjectId: string; relation: string; resourceType: string; resourceId: string; validUntil?: string }) =>
      apiClient.post('/iam/relationships', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-relationships'] }),
  });
}

export function useDeleteRelationship() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/iam/relationships/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-relationships'] }),
  });
}

export function useAbacPolicies() {
  return useQuery<AbacPolicy[]>({
    queryKey: ['iam-policies'],
    queryFn: () => apiClient.get<AbacPolicy[]>('/iam/policies'),
  });
}

export function useUpsertAbacPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<AbacPolicy> & { name: string; effect: 'ALLOW' | 'DENY'; permissions: string[]; conditionExpr: Record<string, unknown> }) =>
      apiClient.post('/iam/policies', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-policies'] }),
  });
}

export function useDeleteAbacPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/iam/policies/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-policies'] }),
  });
}

export function useSimulateAccess() {
  return useMutation({
    mutationFn: (body: { userId: string; permission: string; branchId?: string; departmentId?: string; patientId?: string; resourceStatus?: string; simulateUtcHour?: number }) =>
      apiClient.post<AccessSimulationResult>('/iam/simulator/evaluate', body),
  });
}

export function useIamAuditLogs(limit = 100) {
  return useQuery<Array<Record<string, unknown>>>({
    queryKey: ['iam-audit-logs', limit],
    queryFn: () => apiClient.get(`/iam/audit-logs?limit=${limit}`),
  });
}

export function useBreakGlassSessions(activeOnly = false) {
  return useQuery<BreakGlassSession[]>({
    queryKey: ['iam-break-glass', activeOnly],
    queryFn: () => apiClient.get<BreakGlassSession[]>(`/iam/break-glass?activeOnly=${activeOnly}`),
  });
}

export function useActivateBreakGlass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { patientId: string; branchId?: string; emergencyCategory: string; reason: string; durationMinutes?: number }) =>
      apiClient.post('/iam/break-glass/activate', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-break-glass'] }),
  });
}

export function useRevokeBreakGlass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/iam/break-glass/${id}/revoke`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-break-glass'] }),
  });
}

export function useReviewBreakGlass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reviewStatus, reviewNotes }: { id: string; reviewStatus: 'APPROVED' | 'FLAGGED'; reviewNotes?: string }) =>
      apiClient.post(`/iam/break-glass/${id}/review`, { reviewStatus, reviewNotes }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-break-glass'] }),
  });
}
