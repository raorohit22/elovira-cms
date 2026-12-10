/**
 * @fileoverview Department management hooks
 * @module lib/hooks/use-departments
 * @description React Query hooks for department and hierarchy operations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth';
import { hasPermission } from '@/lib/permissions';

/** Department entity */
export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  headDoctorId?: string;
  headDoctorName?: string;
  parentId?: string;
  status: 'active' | 'inactive';
  floor?: string;
  extension?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Payload for creating a department */
export interface CreateDepartmentPayload {
  name: string;
  code: string;
  description?: string;
  headDoctorId?: string;
  parentId?: string;
  floor?: string;
  extension?: string;
}

/** Payload for updating a department */
export type UpdateDepartmentPayload = Partial<CreateDepartmentPayload> & {
  status?: string;
};

const DEPARTMENTS_KEY = ['departments'] as const;

/** Fetch all departments */
export function useDepartments() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  return useQuery<Department[]>({
    queryKey: [...DEPARTMENTS_KEY],
    queryFn: () => apiClient.get<Department[]>('/departments'),
    enabled: isAuthenticated && hasPermission('clinic:staff:read', user),
  });
}

/** Fetch a single department by ID */
export function useDepartment(id: string) {
  return useQuery<Department>({
    queryKey: [...DEPARTMENTS_KEY, id],
    queryFn: () => apiClient.get<Department>(`/departments/${id}`),
    enabled: !!id,
  });
}

/** Fetch department hierarchy tree */
export function useDepartmentHierarchy() {
  return useQuery<Department[]>({
    queryKey: [...DEPARTMENTS_KEY, 'hierarchy'],
    queryFn: () => apiClient.get<Department[]>('/hierarchy/departments'),
  });
}

/** Create a new department */
export function useCreateDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDepartmentPayload) =>
      apiClient.post<Department>('/departments', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEPARTMENTS_KEY }),
  });
}

/** Update an existing department */
export function useUpdateDepartment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDepartmentPayload) =>
      apiClient.patch<Department>(`/departments/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEPARTMENTS_KEY });
      qc.invalidateQueries({ queryKey: [...DEPARTMENTS_KEY, id] });
    },
  });
}

/** Delete a department */
export function useDeleteDepartment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/departments/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEPARTMENTS_KEY }),
  });
}
