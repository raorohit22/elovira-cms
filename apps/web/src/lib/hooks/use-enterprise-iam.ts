/**
 * @fileoverview React Query Hooks for Enterprise Dynamic Roles, Scopes, Assignments & Overrides
 * @module lib/hooks/use-enterprise-iam
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';

export type DataScope =
  | 'PLATFORM' | 'TENANT' | 'ALL_BRANCHES' | 'ASSIGNED_BRANCHES' | 'CURRENT_BRANCH'
  | 'ASSIGNED_DEPARTMENTS' | 'ASSIGNED_PATIENTS' | 'ASSIGNED_APPOINTMENTS'
  | 'CREATED_BY_USER' | 'OWN_RECORD';

export interface CatalogPermissionSpec {
  key: string;
  domain: string;
  module: string;
  resource: string;
  action: string;
  legacyKey?: string;
  sensitivity: 'STANDARD' | 'CLINICAL_PHI' | 'FINANCIAL' | 'RESTRICTED_IAM';
  supportsScope: boolean;
  description: string;
}

export interface RoleInheritanceSpec {
  id?: string;
  roleId: string;
  parentRoleId: string;
  parentRoleName?: string;
  inheritMode: 'ALL' | 'SELECTED';
  includedPermissions: string[];
  excludedPermissions: string[];
}

export interface ExtendedRole {
  id: string;
  code: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isTemplate: boolean;
  isActive: boolean;
  landingRoute: string;
  priority: number;
  clonedFromRoleId?: string;
  tenantId: string;
  permissions: string[];
  permissionScopes?: Record<string, DataScope>;
  inheritedParents: RoleInheritanceSpec[];
  assignedUserCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ScopedRoleAssignment {
  id: string;
  tenantId: string;
  userId: string;
  roleId: string;
  roleName?: string;
  branchId?: string | null;
  branchName?: string | null;
  departmentId?: string | null;
  departmentName?: string | null;
  validFrom: string;
  validUntil?: string | null;
  isActive: boolean;
  reason?: string;
}

export interface UserPermissionOverride {
  id: string;
  userId: string;
  permission: string;
  effect: 'ALLOW' | 'DENY';
  dataScope: DataScope;
  branchId?: string | null;
  departmentId?: string | null;
  validFrom: string;
  validUntil?: string | null;
  reason: string;
  isActive: boolean;
  createdAt: string;
}

export interface PermissionDelegation {
  id: string;
  delegatorUserId: string;
  delegatorName?: string;
  delegateeUserId: string;
  delegateeName?: string;
  permissions: string[];
  branchId?: string | null;
  validFrom: string;
  validUntil: string;
  revokedAt?: string | null;
  reason: string;
  createdAt: string;
}

export interface FieldPermissionRule {
  id: string;
  tenantId: string;
  roleId: string;
  entityType: string;
  fieldName: string;
  permLevel: number;
  allowRead: boolean;
  allowWrite: boolean;
}

export function usePermissionCatalog() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<CatalogPermissionSpec[]>({
    queryKey: ['iam-catalog'],
    queryFn: () => apiClient.get<CatalogPermissionSpec[]>('/iam/catalog'),
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });
}

export function useExtendedRoles(enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery<ExtendedRole[]>({
    queryKey: ['iam-extended-roles'],
    queryFn: () => apiClient.get<ExtendedRole[]>('/iam/roles/extended'),
    enabled: isAuthenticated && enabled,
  });
}

export function useCompareRoles(roleA?: string, roleB?: string) {
  return useQuery<{
    roleA: { id: string; name: string; totalEffective: number };
    roleB: { id: string; name: string; totalEffective: number };
    shared: string[];
    onlyInA: string[];
    onlyInB: string[];
  }>({
    queryKey: ['iam-role-compare', roleA, roleB],
    queryFn: () => apiClient.get(`/iam/roles/compare?roleA=${encodeURIComponent(roleA!)}&roleB=${encodeURIComponent(roleB!)}`),
    enabled: Boolean(roleA && roleB),
  });
}

export function useCloneRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, ...body }: { roleId: string; name: string; description?: string; landingRoute?: string; cloneInheritance?: boolean }) =>
      apiClient.post(`/iam/roles/${roleId}/clone`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
    },
  });
}

export function useToggleRoleStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, isActive }: { roleId: string; isActive: boolean }) =>
      apiClient.patch(`/iam/roles/${roleId}/status`, { isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
    },
  });
}

export function useConfigureRoleInheritance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, parents }: { roleId: string; parents: Array<Omit<RoleInheritanceSpec, 'roleId' | 'id' | 'parentRoleName'>> }) =>
      apiClient.put(`/iam/roles/${roleId}/inheritance`, { parents }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
    },
  });
}

export function useUpdateRoleScopes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, scopes }: { roleId: string; scopes: Record<string, DataScope> }) =>
      apiClient.put(`/iam/roles/${roleId}/scopes`, { scopes }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-extended-roles'] }),
  });
}

export function useFieldPermissions(entityType: string) {
  return useQuery<FieldPermissionRule[]>({
    queryKey: ['iam-field-perms', entityType],
    queryFn: () => apiClient.get<FieldPermissionRule[]>(`/iam/field-permissions/${encodeURIComponent(entityType)}`),
    enabled: Boolean(entityType),
  });
}

export function useSetFieldPermission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { roleId: string; entityType: string; fieldName: string; permLevel: number; allowRead: boolean; allowWrite: boolean }) =>
      apiClient.post('/iam/field-permissions', body),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['iam-field-perms', vars.entityType] }),
  });
}

export function useUserAssignments(userId?: string) {
  return useQuery<ScopedRoleAssignment[]>({
    queryKey: ['iam-user-assignments', userId],
    queryFn: () => apiClient.get<ScopedRoleAssignment[]>(`/iam/users/${userId}/assignments`),
    enabled: Boolean(userId),
  });
}

export function useSetUserAssignments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, assignments }: { userId: string; assignments: Array<{ roleId: string; branchId?: string | null; departmentId?: string | null; validFrom?: string; validUntil?: string | null; reason?: string }> }) =>
      apiClient.put(`/iam/users/${userId}/assignments`, { assignments }),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['iam-user-assignments', vars.userId] });
      qc.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useOverrides(userId?: string) {
  return useQuery<UserPermissionOverride[]>({
    queryKey: ['iam-overrides', userId || 'all'],
    queryFn: () => apiClient.get<UserPermissionOverride[]>(userId ? `/iam/overrides?userId=${userId}` : '/iam/overrides'),
  });
}

export function useCreateOverride() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { userId: string; permission: string; effect: 'ALLOW' | 'DENY'; dataScope?: DataScope; branchId?: string | null; departmentId?: string | null; validUntil?: string | null; reason: string }) =>
      apiClient.post('/iam/overrides', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-overrides'] }),
  });
}

export function useDeleteOverride() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/iam/overrides/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-overrides'] }),
  });
}

export function useDelegations(userId?: string) {
  return useQuery<PermissionDelegation[]>({
    queryKey: ['iam-delegations', userId || 'all'],
    queryFn: () => apiClient.get<PermissionDelegation[]>(userId ? `/iam/delegations?userId=${userId}` : '/iam/delegations'),
  });
}

export function useCreateDelegation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { delegateeUserId: string; permissions: string[]; branchId?: string | null; validUntil: string; reason: string }) =>
      apiClient.post('/iam/delegations', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-delegations'] }),
  });
}

export function useRevokeDelegation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.post(`/iam/delegations/${id}/revoke`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['iam-delegations'] }),
  });
}
