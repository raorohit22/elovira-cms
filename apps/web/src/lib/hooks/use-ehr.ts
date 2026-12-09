/**
 * @fileoverview Electronic Health Records & Clinical Encounter hooks
 * @module lib/hooks/use-ehr
 * @description React Query hooks aligned with `/clinic/encounters`, diagnoses, prescriptions, labs, and `/clinic/patients/:id/history`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { PatientMedicalHistoryResponse } from '@elovira/contracts';
import { apiClient } from '@/lib/api-client';

export interface Encounter {
  id: string;
  encounterNumber: string;
  patientId: string;
  practitionerId: string;
  appointmentId?: string;
  branchId: string;
  encounterType: string;
  status: 'IN_PROGRESS' | 'FINALIZED' | 'AMENDED';
  chiefComplaint: string;
  historyOfPresentIllness?: string;
  examinationNotes?: string;
  assessmentNotes?: string;
  clinicalPlan?: string;
  startTime: string;
  endTime?: string;
  finalizedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEncounterPayload {
  patientId: string;
  practitionerId: string;
  appointmentId?: string;
  branchId?: string;
  encounterType?: string;
  chiefComplaint: string;
  historyOfPresentIllness?: string;
  examinationNotes?: string;
  assessmentNotes?: string;
  clinicalPlan?: string;
}

export interface UpdateEncounterPayload {
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  examinationNotes?: string;
  assessmentNotes?: string;
  clinicalPlan?: string;
}

export interface AddDiagnosisPayload {
  icd10Code: string;
  diagnosisName: string;
  ranking?: 'PRIMARY' | 'SECONDARY';
  certainty?: 'CONFIRMED' | 'PRESUMED' | 'RULE_OUT';
  notes?: string;
}

export interface CreateEncounterPrescriptionPayload {
  items: Array<{
    medicationId: string;
    medicationName: string;
    dosage: string;
    doseUnit?: string;
    route?: string;
    frequency: string;
    durationDays: number;
    quantity: number;
    instructions?: string;
  }>;
  notes?: string;
}

export interface UpsertHistoryPayload {
  pastMedical?: string;
  pastSurgical?: string;
  familyHistory?: string;
  socialHistory?: string;
  smokingStatus?: string;
  alcoholUse?: string;
  chronicConditions?: string;
}

export interface AddAllergyPayload {
  allergen: string;
  allergenType?: 'DRUG' | 'FOOD' | 'ENVIRONMENT' | 'OTHER';
  severity?: 'MILD' | 'MODERATE' | 'SEVERE';
  reaction: string;
  diagnosedDate?: string;
}

const ENCOUNTERS_KEY = ['clinic', 'encounters'] as const;
const HISTORY_KEY = ['clinic', 'medical-history'] as const;

export function usePatientEncounters(patientId: string) {
  return useQuery<Encounter[]>({
    queryKey: [...ENCOUNTERS_KEY, { patientId }],
    queryFn: () => apiClient.get<Encounter[]>(`/clinic/encounters?patientId=${encodeURIComponent(patientId)}`),
    enabled: !!patientId,
  });
}

export function useEncounter(id: string) {
  return useQuery<Encounter>({
    queryKey: [...ENCOUNTERS_KEY, id],
    queryFn: () => apiClient.get<Encounter>(`/clinic/encounters/${id}`),
    enabled: !!id,
  });
}

export function useCreateEncounter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEncounterPayload) =>
      apiClient.post<Encounter>('/clinic/encounters', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY }),
  });
}

export function useUpdateEncounter(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateEncounterPayload) =>
      apiClient.patch<Encounter>(`/clinic/encounters/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY });
      qc.invalidateQueries({ queryKey: [...ENCOUNTERS_KEY, id] });
    },
  });
}

export function useFinalizeEncounter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.post<{ success: boolean }>(`/clinic/encounters/${id}/finalize`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY }),
  });
}

export function useAddEncounterDiagnosis(encounterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddDiagnosisPayload) =>
      apiClient.post(`/clinic/encounters/${encounterId}/diagnoses`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ENCOUNTERS_KEY }),
  });
}

export function useCreateEncounterPrescription(encounterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEncounterPrescriptionPayload) =>
      apiClient.post(`/clinic/encounters/${encounterId}/prescriptions`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
}

export function useCreateEncounterLabOrder(encounterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { testId: string; notes?: string }) =>
      apiClient.post(`/clinic/encounters/${encounterId}/lab-orders`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
}

export function useMedicalHistory(patientId: string) {
  return useQuery<PatientMedicalHistoryResponse>({
    queryKey: [...HISTORY_KEY, patientId],
    queryFn: () =>
      apiClient.get<PatientMedicalHistoryResponse>(`/clinic/patients/${patientId}/history`),
    enabled: !!patientId,
  });
}

export function useUpsertMedicalHistory(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertHistoryPayload) =>
      apiClient.put(`/clinic/patients/${patientId}/history`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...HISTORY_KEY, patientId] }),
  });
}

export function useAddAllergy(patientId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddAllergyPayload) =>
      apiClient.post(`/clinic/patients/${patientId}/allergies`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...HISTORY_KEY, patientId] }),
  });
}
