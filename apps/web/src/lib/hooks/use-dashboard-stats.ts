/**
 * @fileoverview Dashboard Telemetry Hooks (Admin, Receptionist, Nurse, Pharmacist)
 * @module lib/hooks/use-dashboard-stats
 */

import { useQuery } from '@tanstack/react-query';
import type {
  AdminDashboardTelemetry,
  NurseDashboardTelemetry,
  PharmacistDashboardTelemetry,
  ReceptionistDashboardTelemetry,
} from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';

export interface DashboardStatistics {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  totalRevenue: number;
  doctorsTrend: number;
  patientsTrend: number;
  appointmentsTrend: number;
  revenueTrend: number;
  doctorsSparkline: number[];
  patientsSparkline: number[];
  appointmentsSparkline: number[];
  revenueSparkline: number[];
}

export function useAdminDashboardTelemetry() {
  return useQuery<AdminDashboardTelemetry>({
    queryKey: ['clinic', 'dashboard', 'admin'],
    queryFn: () => apiClient.get<AdminDashboardTelemetry>('/clinic/dashboard/admin'),
    staleTime: 30_000,
  });
}

export function useDashboardStats() {
  const query = useAdminDashboardTelemetry();
  const data: DashboardStatistics | undefined = query.data
    ? {
        totalDoctors: query.data.kpis.doctors.value,
        totalPatients: query.data.kpis.patients.value,
        totalAppointments: query.data.kpis.appointments.value,
        totalRevenue: query.data.kpis.revenue.value,
        doctorsTrend: query.data.kpis.doctors.trendPercent,
        patientsTrend: query.data.kpis.patients.trendPercent,
        appointmentsTrend: query.data.kpis.appointments.trendPercent,
        revenueTrend: query.data.kpis.revenue.trendPercent,
        doctorsSparkline: query.data.kpis.doctors.sparkline,
        patientsSparkline: query.data.kpis.patients.sparkline,
        appointmentsSparkline: query.data.kpis.appointments.sparkline,
        revenueSparkline: query.data.kpis.revenue.sparkline,
      }
    : undefined;

  return {
    data,
    telemetry: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useReceptionistTelemetry() {
  return useQuery<ReceptionistDashboardTelemetry>({
    queryKey: ['clinic', 'dashboard', 'receptionist'],
    queryFn: () => apiClient.get<ReceptionistDashboardTelemetry>('/clinic/dashboard/receptionist'),
    staleTime: 20_000,
  });
}

export function useNurseTelemetry() {
  return useQuery<NurseDashboardTelemetry>({
    queryKey: ['clinic', 'dashboard', 'nurse'],
    queryFn: () => apiClient.get<NurseDashboardTelemetry>('/clinic/dashboard/nurse'),
    staleTime: 20_000,
  });
}

export function usePharmacistTelemetry() {
  return useQuery<PharmacistDashboardTelemetry>({
    queryKey: ['clinic', 'dashboard', 'pharmacist'],
    queryFn: () => apiClient.get<PharmacistDashboardTelemetry>('/clinic/dashboard/pharmacist'),
    staleTime: 30_000,
  });
}
