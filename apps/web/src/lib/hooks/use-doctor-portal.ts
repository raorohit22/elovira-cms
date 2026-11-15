/**
 * @fileoverview Doctor Portal Operations & Clinical Workstation React Query Hooks
 * @module lib/hooks/use-doctor-portal
 * @description
 * Production-ready query and mutation hooks connecting the Doctor Workstation
 * frontend routes with PostgreSQL endpoints under /clinic/doctor-portal:
 * - Unified dashboard KPIs, upcoming patient card, and volume trends
 * - Clinical appointment roster with multi-status transitions
 * - Authored electronic prescriptions list with medication details
 * - Doctor weekly availability schedule planner
 * - Pending appointment requests triage (accept/decline)
 * - Patient satisfaction reviews and doctor reply publishing
 * - Doctor leave applications and entitlement balance
 *
 * @enterprise-standard TanStack Query v5 / Pure Functions / Strict Types
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

// ============================================================================
// Types & Contracts
// ============================================================================

export interface DoctorDashboardData {
  kpis: {
    totalAppointments: { value: number; badge: string; trend: string; chartData: number[] };
    onlineConsultations: { value: number; badge: string; trend: string; chartData: number[] };
    cancelledAppointments: { value: number; badge: string; trend: string; chartData: number[] };
  };
  upcomingAppointment: {
    id: string;
    patientName: string;
    patientId: string;
    patientPhone: string;
    patientAvatar: string;
    dateTime: string;
    department: string;
    mode: 'In-person' | 'Online';
    reason: string;
  } | null;
  chartData: {
    Monthly: { categories: string[]; total: number[]; completed: number[]; maxVal: number };
    Weekly: { categories: string[]; total: number[]; completed: number[]; maxVal: number };
    Yearly: { categories: string[]; total: number[]; completed: number[]; maxVal: number };
  };
  counters: {
    totalPatients: number;
    videoConsultations: number;
    rescheduled: number;
    preVisitBookings: number;
    walkinBookings: number;
    followUps: number;
  };
  recentAppointments: Array<{
    id: string;
    patientName: string;
    patientPhone: string;
    patientAvatar: string;
    dateTime: string;
    mode: 'Online' | 'In-Person';
    status: 'Checked Out' | 'Checked in' | 'Cancelled' | 'Schedule';
    fee: number;
  }>;
  availability: Array<{
    day: string;
    timeSlot: string;
    isClosed?: boolean;
  }>;
  statusBreakdown: {
    checkedOut: number;
    checkedIn: number;
    scheduled: number;
    cancelled: number;
  };
  topPatients: Array<{
    id: string;
    name: string;
    phone: string;
    avatar: string;
    appointmentsCount: number;
  }>;
}

export interface DoctorAppointmentRecord {
  id: string;
  dateTime: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  mode: 'In-person' | 'Online Consultation';
  status: 'Checked Out' | 'Checked in' | 'Cancelled' | 'Schedule';
  reason?: string;
  fee?: number;
}

export interface DoctorPrescriptionRecord {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  date: string;
  medicines: string;
  instructions: string;
  items?: Array<{ name: string; dosage: string; frequency: string; duration: string }>;
}

export interface DoctorScheduleSlot {
  day: string;
  enabled: boolean;
  startTime: string;
  endTime: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface DoctorScheduleResponse {
  clinic: string;
  slotDuration: string;
  days: DoctorScheduleSlot[];
}

export interface DoctorAppointmentRequestItem {
  id: string;
  patientName: string;
  patientPhone: string;
  patientAvatar: string;
  ageGender: string;
  type: 'In Person' | 'Online';
  slot: string;
  reason: string;
}

export interface DoctorReviewRecord {
  id: string;
  patientName: string;
  patientAvatar: string;
  date: string;
  rating: number;
  comment: string;
  reply?: string;
}

export interface DoctorReviewsResponse {
  averageRating: number;
  totalReviews: number;
  distribution: { 5: number; 4: number; 3: number; 2: number; 1: number };
  reviews: DoctorReviewRecord[];
}

export interface DoctorLeaveRecord {
  id: string;
  leaveType: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface DoctorLeavesResponse {
  summary: {
    medical: number;
    casual: number;
    annual: number;
    other: number;
  };
  leaves: DoctorLeaveRecord[];
}

// ============================================================================
// Query Keys
// ============================================================================

export const DOCTOR_PORTAL_KEYS = {
  all: ['doctor-portal'] as const,
  dashboard: (doctorId?: string) => [...DOCTOR_PORTAL_KEYS.all, 'dashboard', doctorId ?? 'default'] as const,
  appointments: (doctorId?: string, status?: string, search?: string) =>
    [...DOCTOR_PORTAL_KEYS.all, 'appointments', { doctorId, status, search }] as const,
  prescriptions: (doctorId?: string, search?: string) =>
    [...DOCTOR_PORTAL_KEYS.all, 'prescriptions', { doctorId, search }] as const,
  schedule: (doctorId?: string) => [...DOCTOR_PORTAL_KEYS.all, 'schedule', doctorId ?? 'default'] as const,
  requests: (doctorId?: string) => [...DOCTOR_PORTAL_KEYS.all, 'requests', doctorId ?? 'default'] as const,
  reviews: (doctorId?: string) => [...DOCTOR_PORTAL_KEYS.all, 'reviews', doctorId ?? 'default'] as const,
  leaves: (doctorId?: string) => [...DOCTOR_PORTAL_KEYS.all, 'leaves', doctorId ?? 'default'] as const,
};

// ============================================================================
// Hook Implementations
// ============================================================================

/**
 * Fetch unified doctor dashboard telemetry (KPIs, volume trends, upcoming visit)
 */
export function useDoctorDashboard(doctorId?: string) {
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  return useQuery<DoctorDashboardData>({
    queryKey: DOCTOR_PORTAL_KEYS.dashboard(doctorId),
    queryFn: () => apiClient.get<DoctorDashboardData>(`/clinic/doctor-portal/dashboard${query}`),
    staleTime: 30_000,
  });
}

/**
 * Fetch doctor appointments roster with optional status and text search filtering
 */
export function useDoctorPortalAppointments(doctorId?: string, status?: string, search?: string) {
  const params = new URLSearchParams();
  if (doctorId) params.append('doctorId', doctorId);
  if (status && status !== 'All Status') params.append('status', status);
  if (search) params.append('search', search);
  const queryStr = params.toString() ? `?${params.toString()}` : '';

  return useQuery<DoctorAppointmentRecord[]>({
    queryKey: DOCTOR_PORTAL_KEYS.appointments(doctorId, status, search),
    queryFn: () => apiClient.get<DoctorAppointmentRecord[]>(`/clinic/doctor-portal/appointments${queryStr}`),
  });
}

/**
 * Mutation to transition clinical appointment status (Checked In, Checked Out, Cancelled)
 */
export function useUpdateDoctorAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ appointmentId, status }: { appointmentId: string; status: string }) =>
      apiClient.post<{ success: boolean; appointmentId: string; status: string }>(
        `/clinic/doctor-portal/appointments/${appointmentId}/status`,
        { status },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.all });
    },
  });
}

/**
 * Fetch prescriptions authored by doctor with optional patient/medication search
 */
export function useDoctorPrescriptions(doctorId?: string, search?: string) {
  const params = new URLSearchParams();
  if (doctorId) params.append('doctorId', doctorId);
  if (search) params.append('search', search);
  const queryStr = params.toString() ? `?${params.toString()}` : '';

  return useQuery<DoctorPrescriptionRecord[]>({
    queryKey: DOCTOR_PORTAL_KEYS.prescriptions(doctorId, search),
    queryFn: () => apiClient.get<DoctorPrescriptionRecord[]>(`/clinic/doctor-portal/prescriptions${queryStr}`),
  });
}

/**
 * Fetch weekly consultation availability schedule
 */
export function useDoctorSchedule(doctorId?: string) {
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  return useQuery<DoctorScheduleResponse>({
    queryKey: DOCTOR_PORTAL_KEYS.schedule(doctorId),
    queryFn: () => apiClient.get<DoctorScheduleResponse>(`/clinic/doctor-portal/schedule${query}`),
  });
}

/**
 * Mutation to save weekly consultation availability schedule
 */
export function useSaveDoctorSchedule(doctorId?: string) {
  const queryClient = useQueryClient();
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';

  return useMutation({
    mutationFn: (payload: {
      clinic?: string;
      slotDuration?: string;
      days: Array<{ day: string; enabled: boolean; startTime: string; endTime: string; breakStart?: string; breakEnd?: string }>;
    }) => apiClient.put<{ success: boolean; updated: number }>(`/clinic/doctor-portal/schedule${query}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.schedule(doctorId) });
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.dashboard(doctorId) });
    },
  });
}

/**
 * Fetch appointment requests awaiting practitioner triage
 */
export function useDoctorAppointmentRequests(doctorId?: string) {
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  return useQuery<DoctorAppointmentRequestItem[]>({
    queryKey: DOCTOR_PORTAL_KEYS.requests(doctorId),
    queryFn: () => apiClient.get<DoctorAppointmentRequestItem[]>(`/clinic/doctor-portal/requests${query}`),
  });
}

/**
 * Mutation to triage appointment request (ACCEPT or DECLINE)
 */
export function useTriageAppointmentRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ appointmentId, action }: { appointmentId: string; action: 'ACCEPT' | 'DECLINE' }) =>
      apiClient.post<{ success: boolean; appointmentId: string; action: string }>(
        `/clinic/doctor-portal/requests/${appointmentId}/triage`,
        { action },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.requests() });
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.appointments() });
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.dashboard() });
    },
  });
}

/**
 * Fetch verified patient reviews, aggregate score, and distribution
 */
export function useDoctorReviews(doctorId?: string) {
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  return useQuery<DoctorReviewsResponse>({
    queryKey: DOCTOR_PORTAL_KEYS.reviews(doctorId),
    queryFn: () => apiClient.get<DoctorReviewsResponse>(`/clinic/doctor-portal/reviews${query}`),
  });
}

/**
 * Mutation to record practitioner reply to a patient review
 */
export function useReplyDoctorReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reviewId, reply }: { reviewId: string; reply: string }) =>
      apiClient.post<{ success: boolean; reviewId: string }>(`/clinic/doctor-portal/reviews/${reviewId}/reply`, {
        reply,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.reviews() });
    },
  });
}

/**
 * Fetch doctor leave records and entitlement balances
 */
export function useDoctorLeaves(doctorId?: string) {
  const query = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  return useQuery<DoctorLeavesResponse>({
    queryKey: DOCTOR_PORTAL_KEYS.leaves(doctorId),
    queryFn: () => apiClient.get<DoctorLeavesResponse>(`/clinic/doctor-portal/leaves${query}`),
  });
}

/**
 * Mutation to submit a new leave application
 */
export function useApplyDoctorLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      doctorId?: string;
      leaveType: string;
      from: string;
      to: string;
      days: number;
      reason: string;
    }) => apiClient.post<{ success: boolean; leaveId: string }>(`/clinic/doctor-portal/leaves`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DOCTOR_PORTAL_KEYS.leaves() });
    },
  });
}
