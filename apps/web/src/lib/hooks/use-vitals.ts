/**
 * @fileoverview Vitals recording hooks
 * @module lib/hooks/use-vitals
 * @description React Query hooks aligned with `/clinic/patients/:id/vitals`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Normalized clinical vital signs observation. */
export interface VitalsReading {
  id: string;
  patientId: string;
  encounterId?: string;
  recordedAt: string;
  bpSystolic?: number;
  bpDiastolic?: number;
  pulseRate?: number;
  temperatureCelsius?: number;
  respiratoryRate?: number;
  spo2Percent?: number;
  heightCm?: number;
  weightKg?: number;
  bmi?: number;
  notes?: string;
}

/** Payload accepted by POST `/clinic/patients/:id/vitals`. */
export interface RecordVitalsPayload {
  patientId: string;
  encounterId?: string;
  bpSystolic?: number;
  bpDiastolic?: number;
  pulseRate?: number;
  temperatureCelsius?: number;
  respiratoryRate?: number;
  spo2Percent?: number;
  heightCm?: number;
  weightKg?: number;
  notes?: string;
}

const VITALS_KEY = ['clinic', 'vitals'] as const;

/** Fetch chronological vitals observations for a patient. */
export function usePatientVitals(patientId: string) {
  return useQuery<VitalsReading[]>({
    queryKey: [...VITALS_KEY, patientId],
    queryFn: () =>
      apiClient.get<VitalsReading[]>(`/clinic/patients/${patientId}/vitals`),
    enabled: !!patientId,
  });
}

/** Derive latest vitals observation from `/clinic/patients/:id/vitals`. */
export function useLatestVitals(patientId: string) {
  return useQuery<VitalsReading | null>({
    queryKey: [...VITALS_KEY, patientId, 'latest'],
    queryFn: async () => {
      const list = await apiClient.get<VitalsReading[]>(`/clinic/patients/${patientId}/vitals`);
      return list[0] ?? null;
    },
    enabled: !!patientId,
  });
}

/** Record new patient vital signs (`POST /clinic/patients/:id/vitals`). */
export function useRecordVitals() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ patientId, encounterId, ...body }: RecordVitalsPayload) => {
      const qs = encounterId ? `?encounterId=${encodeURIComponent(encounterId)}` : '';
      return apiClient.post<VitalsReading>(`/clinic/patients/${patientId}/vitals${qs}`, body);
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...VITALS_KEY, variables.patientId] });
      qc.invalidateQueries({ queryKey: ['patients', variables.patientId, 'ehr'] });
    },
  });
}
