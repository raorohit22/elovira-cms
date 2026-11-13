/**
 * @fileoverview Dashboard data provider hook
 * @module lib/hooks/use-dashboard-stats
 * @description
 * Aggregated dashboard statistics hook that fetches data from multiple API endpoints
 * and provides graceful fallback to presentational defaults when the backend is unavailable.
 * This is the single entry point for the admin dashboard's summary cards.
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Aggregated dashboard statistics */
export interface DashboardStatistics {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  totalRevenue: number;
  doctorsTrend: number;
  patientsTrend: number;
  appointmentsTrend: number;
  revenueTrend: number;
}

/** Default statistics used when API is unreachable */
const FALLBACK_STATS: DashboardStatistics = {
  totalDoctors: 0,
  totalPatients: 0,
  totalAppointments: 0,
  totalRevenue: 0,
  doctorsTrend: 0,
  patientsTrend: 0,
  appointmentsTrend: 0,
  revenueTrend: 0,
};

/**
 * Fetch aggregated dashboard statistics from the clinic dashboard endpoint.
 * Falls back to the clinic-specific stats endpoint, then to zeroed defaults.
 */
export function useDashboardStats() {
  return useQuery<DashboardStatistics>({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      try {
        // Try the dedicated dashboard stats endpoint first
        return await apiClient.get<DashboardStatistics>('/clinic/dashboard/stats');
      } catch {
        // Fallback: aggregate from individual endpoints
        try {
          const [doctors, patients, appointments] = await Promise.allSettled([
            apiClient.get<{ total: number }>('/doctors?page=1&limit=1'),
            apiClient.get<{ total: number }>('/patients?page=1&limit=1'),
            apiClient.get<{ total: number }>('/appointments?page=1&limit=1'),
          ]);

          return {
            totalDoctors:
              doctors.status === 'fulfilled' ? doctors.value.total : 0,
            totalPatients:
              patients.status === 'fulfilled' ? patients.value.total : 0,
            totalAppointments:
              appointments.status === 'fulfilled'
                ? appointments.value.total
                : 0,
            totalRevenue: 0,
            doctorsTrend: 0,
            patientsTrend: 0,
            appointmentsTrend: 0,
            revenueTrend: 0,
          };
        } catch {
          return FALLBACK_STATS;
        }
      }
    },
    staleTime: 60_000, // Dashboard stats refresh every 60 seconds
    retry: 1,
  });
}
