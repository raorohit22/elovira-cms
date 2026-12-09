/**
 * @fileoverview Clinical Assessments & Legal Addenda Repository
 * @module apps/clinic/modules/31-specialty-clinical/assessments.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import {
  CreateAmendmentInput,
  CreateAssessmentInput,
  calculateMewsScore,
  deriveAcuityFromMews,
} from './specialty-clinical.types';

export interface ClinicalAssessmentRecord {
  id: string;
  assessment_code: string;
  patient_id: string;
  patient_name: string;
  patient_mrn: string;
  practitioner_id: string;
  practitioner_name: string;
  specialty: string;
  assessment_type: string;
  acuity_level: string;
  mews_score: number;
  chief_complaint: string;
  treatment_plan: string;
  vitals_json: Record<string, unknown>;
  provisional_diagnoses_json: unknown[];
  disposition: string;
  status: string;
  is_locked: boolean;
  signed_at: string | null;
  signed_by: string | null;
  created_at: string;
  amendments?: unknown[];
}

@Injectable()
export class AssessmentsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listAssessments(tenantId: string, patientId?: string): Promise<ClinicalAssessmentRecord[]> {
    const params: unknown[] = [tenantId];
    const filter = patientId ? `AND a.patient_id = $2` : '';
    if (patientId) params.push(patientId);

    const res = await this.dbService.query<ClinicalAssessmentRecord>(
      `SELECT a.*,
              COALESCE((SELECT json_agg(am ORDER BY am.created_at ASC)
                        FROM his_assessment_amendments am
                        WHERE am.assessment_id = a.id AND am.tenant_id = a.tenant_id), '[]'::json) AS amendments
       FROM his_clinical_assessments a
       WHERE a.tenant_id = $1 ${filter}
       ORDER BY a.created_at DESC
       LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createAssessment(tenantId: string, dto: CreateAssessmentInput): Promise<ClinicalAssessmentRecord> {
    const patRes = await this.dbService.query<{ first_name: string; last_name: string; mrn: string }>(
      `SELECT first_name, last_name, mrn FROM cln_patients WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.patientId, tenantId],
      tenantId,
    );
    const patient = patRes.rows[0];
    if (!patient) throw new NotFoundException(`Patient '${dto.patientId}' not found`);

    const pracRes = await this.dbService.query<{ first_name: string; last_name: string; specialty: string }>(
      `SELECT first_name, last_name, specialty FROM cln_practitioners WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.practitionerId, tenantId],
      tenantId,
    );
    const practitioner = pracRes.rows[0];
    const practitionerName = practitioner
      ? `Dr. ${practitioner.first_name} ${practitioner.last_name}`.trim()
      : 'Attending Clinician';

    const mewsScore = calculateMewsScore(dto.vitals);
    const acuityLevel = dto.acuityLevel || deriveAcuityFromMews(mewsScore);
    const id = `assm_${crypto.randomBytes(6).toString('hex')}`;
    const code = `ASM-${new Date().toISOString().slice(0, 7).replace('-', '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const isLocked = dto.isLocked !== false;

    const res = await this.dbService.query<ClinicalAssessmentRecord>(
      `INSERT INTO his_clinical_assessments
       (id, tenant_id, branch_id, assessment_code, patient_id, patient_name, patient_mrn,
        practitioner_id, practitioner_name, specialty, encounter_id, appointment_id,
        assessment_type, acuity_level, mews_score, chief_complaint, hpi, past_medical_history,
        allergies, vitals_json, review_of_systems_json, physical_examination_json,
        provisional_diagnoses_json, treatment_plan, orders_requested_json, disposition,
        follow_up_date, status, is_locked, signed_at, signed_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31)
       RETURNING *`,
      [
        id,
        tenantId,
        dto.branchId || null,
        code,
        dto.patientId,
        `${patient.first_name} ${patient.last_name}`.trim(),
        patient.mrn,
        dto.practitionerId,
        practitionerName,
        dto.specialty || practitioner?.specialty || 'General Practice',
        dto.encounterId || null,
        dto.appointmentId || null,
        dto.assessmentType || 'INITIAL_CONSULTATION',
        acuityLevel,
        mewsScore,
        dto.chiefComplaint,
        dto.hpi || null,
        dto.pastMedicalHistory || null,
        dto.allergies || null,
        JSON.stringify(dto.vitals || {}),
        JSON.stringify(dto.reviewOfSystems || {}),
        JSON.stringify(dto.physicalExamination || {}),
        JSON.stringify(dto.provisionalDiagnoses || []),
        dto.treatmentPlan,
        JSON.stringify(dto.ordersRequested || []),
        dto.disposition || 'FOLLOW_UP',
        dto.followUpDate || null,
        isLocked ? 'SIGNED' : 'DRAFT',
        isLocked,
        isLocked ? new Date().toISOString() : null,
        isLocked ? dto.signedBy || practitionerName : null,
      ],
      tenantId,
    );
    return { ...res.rows[0], amendments: [] };
  }

  async addAmendment(tenantId: string, assessmentId: string, dto: CreateAmendmentInput) {
    const existing = await this.dbService.query<{ id: string }>(
      `SELECT id FROM his_clinical_assessments WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [assessmentId, tenantId],
      tenantId,
    );
    if (!existing.rows[0]) throw new NotFoundException(`Assessment '${assessmentId}' not found`);

    const id = `amd_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query(
      `INSERT INTO his_assessment_amendments
       (id, tenant_id, assessment_id, practitioner_id, practitioner_name, amendment_reason, addendum_text)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        id,
        tenantId,
        assessmentId,
        dto.practitionerId,
        dto.practitionerName || 'Attending Clinician',
        dto.amendmentReason,
        dto.addendumText,
      ],
      tenantId,
    );
    return res.rows[0];
  }
}
