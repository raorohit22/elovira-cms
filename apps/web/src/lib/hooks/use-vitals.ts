/**
 * @fileoverview Vitals recording hooks
 * @module lib/hooks/use-vitals
 * @description React Query hooks for recording and retrieving patient vitals.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Single vitals reading */
export interface VitalsReading {
  id: string;
  patientId: string;
  encounterId?: string;
  recordedBy: string;
  recordedAt: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bmi?: number;
  painLevel?: number;
  notes?: string;
}

/** Payload for recording vitals */
export interface RecordVitalsPayload {
  patientId: string;
  encounterId?: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  painLevel?: number;
  notes?: string;
}

const VITALS_KEY = ['vitals'] as const;

/** Fetch vitals history for a patient */
export function usePatientVitals(patientId: string, limit = 20) {
  return useQuery<VitalsReading[]>({
    queryKey: [...VITALS_KEY, patientId, { limit }],
    queryFn: () =>
      apiClient.get<VitalsReading[]>(
        `/vitals?patientId=${patientId}&limit=${limit}`,
      ),
    enabled: !!patientId,
  });
}

/** Fetch latest vitals reading for a patient */
export function useLatestVitals(patientId: string) {
  return useQuery<VitalsReading>({
    queryKey: [...VITALS_KEY, patientId, 'latest'],
    queryFn: () =>
      apiClient.get<VitalsReading>(`/vitals/latest?patientId=${patientId}`),
    enabled: !!patientId,
  });
}

/** Record new vitals */
export function useRecordVitals() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordVitalsPayload) =>
      apiClient.post<VitalsReading>('/vitals', payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: [...VITALS_KEY, variables.patientId],
      });
    },
  });
}
