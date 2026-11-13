/**
 * @fileoverview Electronic Health Records hooks
 * @module lib/hooks/use-ehr
 * @description React Query hooks for EHR encounters and medical history.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

/** Clinical encounter / visit record */
export interface Encounter {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName?: string;
  appointmentId?: string;
  type: 'outpatient' | 'inpatient' | 'emergency' | 'teleconsultation';
  status: 'in-progress' | 'completed' | 'cancelled';
  chiefComplaint?: string;
  presentIllness?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
  startedAt: string;
  endedAt?: string;
  tenantId: string;
  createdAt: string;
}

/** Medical history entry */
export interface MedicalHistoryEntry {
  id: string;
  patientId: string;
  type: 'condition' | 'allergy' | 'surgery' | 'family' | 'social';
  title: string;
  description?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  dateRecorded: string;
  isActive: boolean;
}

/** Payload for creating an encounter */
export interface CreateEncounterPayload {
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  type: string;
  chiefComplaint?: string;
  presentIllness?: string;
  notes?: string;
}

/** Payload for updating an encounter */
export interface UpdateEncounterPayload {
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
  status?: string;
}

const ENCOUNTERS_KEY = ['encounters'] as const;
const HISTORY_KEY = ['medical-history'] as const;

/** Fetch encounters for a patient */
export function usePatientEncounters(patientId: string) {
  return useQuery<Encounter[]>({
    queryKey: [...ENCOUNTERS_KEY, { patientId }],
    queryFn: () =>
      apiClient.get<Encounter[]>(`/encounters?patientId=${patientId}`),
    enabled: !!patientId,
  });
}

/** Fetch a single encounter */
export function useEncounter(id: string) {
  return useQuery<Encounter>({
    queryKey: [...ENCOUNTERS_KEY, id],
    queryFn: () => apiClient.get<Encounter>(`/encounters/${id}`),
    enabled: !!id,
  });
}

/** Create a new encounter */
export function useCreateEncounter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEncounterPayload) =>
      apiClient.post<Encounter>('/encounters', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY }),
  });
}

/** Update an encounter (add diagnosis, treatment plan, close) */
export function useUpdateEncounter(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateEncounterPayload) =>
      apiClient.patch<Encounter>(`/encounters/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY });
      qc.invalidateQueries({ queryKey: [...ENCOUNTERS_KEY, id] });
    },
  });
}

/** Fetch medical history for a patient */
export function useMedicalHistory(patientId: string) {
  return useQuery<MedicalHistoryEntry[]>({
    queryKey: [...HISTORY_KEY, patientId],
    queryFn: () =>
      apiClient.get<MedicalHistoryEntry[]>(
        `/medical-history?patientId=${patientId}`,
      ),
    enabled: !!patientId,
  });
}

/** Add a medical history entry */
export function useAddMedicalHistory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      payload: Omit<MedicalHistoryEntry, 'id' | 'dateRecorded'>,
    ) => apiClient.post<MedicalHistoryEntry>('/medical-history', payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: [...HISTORY_KEY, variables.patientId],
      });
    },
  });
}
