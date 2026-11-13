/**
 * @fileoverview Staff management hooks
 * @module lib/hooks/use-staff
 * @description React Query hooks for staff directory, schedules, leaves, and payroll.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Staff member entity */
export interface StaffMember {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: string;
  departmentId?: string;
  departmentName?: string;
  designation?: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

/** Leave request entity */
export interface LeaveRequest {
  id: string;
  staffId: string;
  staffName: string;
  leaveType: 'casual' | 'sick' | 'annual' | 'maternity' | 'other';
  startDate: string;
  endDate: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  createdAt: string;
}

/** Payload for creating a leave request */
export interface CreateLeavePayload {
  staffId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

const STAFF_KEY = ['staff'] as const;
const LEAVES_KEY = ['leaves'] as const;

/** Fetch paginated staff list */
export function useStaff(page = 1, limit = 20, search?: string) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.append('search', search);

  return useQuery<PaginatedResponse<StaffMember>>({
    queryKey: [...STAFF_KEY, { page, limit, search }],
    queryFn: () =>
      apiClient.get<PaginatedResponse<StaffMember>>(`/staff?${params}`),
  });
}

/** Fetch a single staff member */
export function useStaffMember(id: string) {
  return useQuery<StaffMember>({
    queryKey: [...STAFF_KEY, id],
    queryFn: () => apiClient.get<StaffMember>(`/staff/${id}`),
    enabled: !!id,
  });
}

/** Fetch leave requests */
export function useLeaveRequests(
  filters?: { status?: string; staffId?: string },
) {
  const params = new URLSearchParams();
  if (filters?.status) params.append('status', filters.status);
  if (filters?.staffId) params.append('staffId', filters.staffId);

  const qs = params.toString();
  return useQuery<LeaveRequest[]>({
    queryKey: [...LEAVES_KEY, filters],
    queryFn: () =>
      apiClient.get<LeaveRequest[]>(`/leaves${qs ? `?${qs}` : ''}`),
  });
}

/** Create a leave request */
export function useCreateLeaveRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLeavePayload) =>
      apiClient.post<LeaveRequest>('/leaves', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LEAVES_KEY }),
  });
}

/** Approve or reject a leave request */
export function useUpdateLeaveStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id: string; status: 'approved' | 'rejected' }) =>
      apiClient.patch<LeaveRequest>(`/leaves/${payload.id}`, {
        status: payload.status,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: LEAVES_KEY }),
  });
}
