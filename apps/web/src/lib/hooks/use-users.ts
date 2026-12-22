/**
 * @fileoverview User management hooks
 * @module lib/hooks/use-users
 * @description React Query hooks for user accounts, roles, and permissions.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { RoleSummaryDto } from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';

/** User account entity */
export interface User {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  roleIds?: string[];
  roleDetails?: RoleSummaryDto[];
  permissions: string[];
  isActive: boolean;
  isSuperAdmin: boolean;
  tenantId: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

/** Role entity */
export interface Role {
  id: string;
  code?: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  tenantId: string;
}

/** Payload for creating a user */
export interface CreateUserPayload {
  email: string;
  fullName: string;
  password: string;
  roles?: string[];
  isActive?: boolean;
}

/** Payload for updating a user */
export interface UpdateUserPayload {
  fullName?: string;
  roles?: string[];
  isActive?: boolean;
  password?: string;
}

/** Payload for creating a role */
export interface CreateRolePayload {
  name: string;
  description?: string;
  permissions: string[];
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const USERS_KEY = ['users'] as const;
const ROLES_KEY = ['roles'] as const;

/** Fetch paginated users */
export function useUsers(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.append('search', search);

  return useQuery<PaginatedResponse<User>>({
    queryKey: [...USERS_KEY, { page, limit, search }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<User>>(`/iam/users?${params}`),
  });
}

/** Fetch a single user */
export function useUser(id: string) {
  return useQuery<User>({
    queryKey: [...USERS_KEY, id],
    queryFn: () => apiClient.get<User>(`/iam/users/${id}`),
    enabled: !!id,
  });
}

/** Create a new user account */
export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      apiClient.post<User>('/iam/users', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: USERS_KEY }),
  });
}

/** Update a user */
export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateUserPayload) =>
      apiClient.patch<User>(`/iam/users/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: [...USERS_KEY, id] });
      qc.invalidateQueries({ queryKey: ['iam', 'me'] });
      qc.invalidateQueries({ queryKey: ['iam', 'fast-lock'] });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Update any user by ID dynamically (for tables and modals) */
export function usePatchUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      apiClient.patch<User>(`/iam/users/${id}`, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: [...USERS_KEY, variables.id] });
      qc.invalidateQueries({ queryKey: ['iam', 'me'] });
      qc.invalidateQueries({ queryKey: ['iam', 'fast-lock'] });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Delete (deactivate) a user */
export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/iam/users/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Fetch all roles */
export function useRoles(enabled = true) {
  return useQuery<Role[]>({
    queryKey: [...ROLES_KEY],
    queryFn: () => apiClient.get<Role[]>('/iam/roles'),
    enabled,
  });
}

/** Fetch a single role */
export function useRole(id: string) {
  return useQuery<Role>({
    queryKey: [...ROLES_KEY, id],
    queryFn: () => apiClient.get<Role>(`/iam/roles/${id}`),
    enabled: !!id,
  });
}

/** Create a new role */
export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRolePayload) =>
      apiClient.post<Role>('/iam/roles', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ROLES_KEY });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Update a role */
export function useUpdateRole(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CreateRolePayload>) =>
      apiClient.patch<Role>(`/iam/roles/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ROLES_KEY });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
      qc.invalidateQueries({ queryKey: [...ROLES_KEY, id] });
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: ['iam', 'me'] });
      qc.invalidateQueries({ queryKey: ['iam', 'fast-lock'] });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Dynamically update any role by ID */
export function usePatchRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateRolePayload> }) =>
      apiClient.patch<Role>(`/iam/roles/${id}`, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ROLES_KEY });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
      qc.invalidateQueries({ queryKey: [...ROLES_KEY, vars.id] });
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: ['iam', 'me'] });
      qc.invalidateQueries({ queryKey: ['iam', 'fast-lock'] });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Delete a custom role */
export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/iam/roles/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ROLES_KEY });
      qc.invalidateQueries({ queryKey: ['iam-extended-roles'] });
      qc.invalidateQueries({ queryKey: USERS_KEY });
      qc.invalidateQueries({ queryKey: ['security'] });
    },
  });
}

/** Fetch all available permissions */
export function usePermissions() {
  return useQuery<string[]>({
    queryKey: ['permissions'],
    queryFn: () => apiClient.get<string[]>('/iam/permissions'),
  });
}
