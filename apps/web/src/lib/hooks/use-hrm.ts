/**
 * @fileoverview Clinic HRM & Fixed Assets React Query Hooks
 * @module lib/hooks/use-hrm
 * @description Live CRUD hooks for `/clinic/staff`, `/clinic/departments`, `/clinic/assets`, and `/clinic/hrm/*`.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface ApiStaffRow {
  id: string;
  employee_number: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  department_id?: string | null;
  department_name?: string | null;
  designation?: string | null;
  role_name?: string | null;
  staff_type?: string | null;
  gender?: string | null;
  dob?: string | null;
  blood_group?: string | null;
  joining_date?: string | null;
  base_salary?: number | string | null;
  status: string;
  employment_type?: string | null;
  address1?: string | null;
  address2?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  pincode?: string | null;
  avatar_url?: string | null;
}

export interface ApiDepartmentRow {
  id: string;
  department_name: string;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
  employee_count?: number | null;
}

export interface ApiDesignationRow {
  id: string;
  name: string;
  department?: string | null;
  staff_type?: string | null;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface ApiHolidayRow {
  id: string;
  name: string;
  date: string;
  day?: string | null;
  description?: string | null;
  status?: string | null;
}

export interface ApiLeaveTypeRow {
  id: string;
  leave_type_name?: string;
  name?: string;
  max_days_per_year?: number;
  is_unpaid?: boolean;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
}

export interface ApiLeaveRow {
  id: string;
  employee_id: string;
  employee_number?: string;
  first_name?: string;
  last_name?: string;
  leave_type_id?: string;
  leave_type_name?: string;
  start_date: string;
  end_date: string;
  total_days: number | string;
  duration_type?: string | null;
  status: string;
  reason?: string | null;
  created_at?: string | null;
}

export interface ApiAttendanceRow {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  employee_number?: string;
  designation?: string;
  attendance_date: string;
  status: string;
}

export interface ApiPayrollRow {
  id: string;
  employee_id: string;
  employee_number?: string;
  first_name: string;
  last_name: string;
  designation?: string;
  period_start?: string;
  period_end?: string;
  base_salary: number | string;
  gross_pay: number | string;
  total_deductions: number | string;
  net_pay: number | string;
  status: string;
}

export interface ApiAssetRow {
  id: string;
  asset_code: string;
  asset_name: string;
  category?: string;
  purchase_date?: string;
  purchase_cost?: number | string;
  useful_life_months?: number;
  assignee_user_id?: string | null;
  assignee_name?: string | null;
  assignee_email?: string | null;
  assignee_avatar?: string | null;
  purchase_from?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  serial_number?: string | null;
  supplier?: string | null;
  asset_condition?: string | null;
  warranty?: string | null;
  warranty_end?: string | null;
  approval_status?: string | null;
  status: string;
  description?: string | null;
}

const HRM_KEY = ['clinic', 'hrm'] as const;
const ASSETS_KEY = ['clinic', 'assets'] as const;

export const useClinicStaffList = () =>
  useQuery<ApiStaffRow[]>({ queryKey: [...HRM_KEY, 'staff'], queryFn: () => apiClient.get('/clinic/staff') });

export const useClinicDepartmentsList = () =>
  useQuery<ApiDepartmentRow[]>({ queryKey: [...HRM_KEY, 'departments'], queryFn: () => apiClient.get('/clinic/departments') });

export const useClinicDesignations = () =>
  useQuery<ApiDesignationRow[]>({ queryKey: [...HRM_KEY, 'designation'], queryFn: () => apiClient.get('/clinic/hrm/designation') });

export const useClinicHolidays = () =>
  useQuery<ApiHolidayRow[]>({ queryKey: [...HRM_KEY, 'holidays'], queryFn: () => apiClient.get('/clinic/hrm/holidays') });

export const useClinicLeaveTypes = () =>
  useQuery<ApiLeaveTypeRow[]>({ queryKey: [...HRM_KEY, 'leave-types'], queryFn: () => apiClient.get('/clinic/hrm/leave-types') });

export const useClinicLeaves = () =>
  useQuery<ApiLeaveRow[]>({ queryKey: [...HRM_KEY, 'leaves'], queryFn: () => apiClient.get('/clinic/hrm/leaves') });

export const useClinicAttendance = () =>
  useQuery<ApiAttendanceRow[]>({ queryKey: [...HRM_KEY, 'attendance'], queryFn: () => apiClient.get('/clinic/hrm/attendance') });

export const useClinicPayroll = () =>
  useQuery<ApiPayrollRow[]>({ queryKey: [...HRM_KEY, 'payroll'], queryFn: () => apiClient.get('/clinic/hrm/payroll') });

export const useClinicAssets = () =>
  useQuery<ApiAssetRow[]>({ queryKey: ASSETS_KEY, queryFn: () => apiClient.get('/clinic/assets') });

function useCrudMutation<TBody extends Record<string, unknown>>(basePath: string, key: readonly unknown[]) {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: key });
  return {
    create: useMutation({ mutationFn: (b: TBody) => apiClient.post(basePath, b), onSuccess: inv }),
    update: useMutation({ mutationFn: ({ id, ...b }: { id: string } & Partial<TBody>) => apiClient.patch(`${basePath}/${id}`, b), onSuccess: inv }),
    remove: useMutation({ mutationFn: (id: string) => apiClient.delete(`${basePath}/${id}`), onSuccess: inv }),
  };
}

export function useStaffMutations() {
  return useCrudMutation<Record<string, unknown>>('/clinic/staff', HRM_KEY);
}

export function useDepartmentMutations() {
  return useCrudMutation<{ name: string; description?: string; status?: string }>('/clinic/departments', HRM_KEY);
}

export function useDesignationMutations() {
  return useCrudMutation<{ name: string; department: string; type?: string; description?: string; status?: string }>('/clinic/hrm/designation', HRM_KEY);
}

export function useLeaveTypeMutations() {
  return useCrudMutation<{ name: string; maxDaysPerYear: number; isUnpaid?: boolean; description?: string; status?: string }>('/clinic/hrm/leave-types', HRM_KEY);
}

export function useHolidayMutations() {
  return useCrudMutation<{ name: string; date: string; day?: string; description?: string; status?: string }>('/clinic/hrm/holidays', HRM_KEY);
}

export function useAssetMutations() {
  return useCrudMutation<Record<string, unknown>>('/clinic/assets', ASSETS_KEY);
}

export function useLeaveMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: HRM_KEY });
  return {
    createLeave: useMutation({
      mutationFn: (b: { employeeId: string; leaveTypeId: string; fromDate: string; toDate: string; totalDays: number; durationType?: string; reason?: string }) =>
        apiClient.post('/clinic/hrm/leaves', b),
      onSuccess: inv,
    }),
    updateLeaveStatus: useMutation({
      mutationFn: ({ id, status, approvedBy }: { id: string; status: string; approvedBy?: string }) =>
        apiClient.patch(`/clinic/hrm/leaves/${id}`, { status, approvedBy }),
      onSuccess: inv,
    }),
    deleteLeave: useMutation({ mutationFn: (id: string) => apiClient.delete(`/clinic/hrm/leaves/${id}`), onSuccess: inv }),
  };
}

export function useAttendanceMutations() {
  const qc = useQueryClient();
  return {
    upsertAttendance: useMutation({
      mutationFn: (b: { employeeId: string; date: string; status: string }) => apiClient.put('/clinic/hrm/attendance', b),
      onSuccess: () => qc.invalidateQueries({ queryKey: HRM_KEY }),
    }),
  };
}

export function usePayrollMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: HRM_KEY });
  return {
    createPayroll: useMutation({
      mutationFn: (b: { employeeId: string; baseSalary: number; netPay: number; status?: string }) =>
        apiClient.post('/clinic/hrm/payroll', b),
      onSuccess: inv,
    }),
    deletePayroll: useMutation({ mutationFn: (id: string) => apiClient.delete(`/clinic/hrm/payroll/${id}`), onSuccess: inv }),
  };
}
