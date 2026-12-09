/**
 * @fileoverview Diabetes Chronic Care & Glycemic Monitoring Repository
 * @module apps/clinic/modules/31-specialty-clinical/diabetes.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../../infrastructure/database/database.service';
import {
  CreateDiabetesProfileInput,
  CreateGlycemicLogInput,
  classifyGlycemicReading,
} from './specialty-clinical.types';

@Injectable()
export class DiabetesRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async listDiabetesProfiles(tenantId: string, patientId?: string) {
    const params: unknown[] = [tenantId];
    const filter = patientId ? `AND patient_id = $2` : '';
    if (patientId) params.push(patientId);
    const res = await this.dbService.query(
      `SELECT * FROM his_diabetes_patient_profiles WHERE tenant_id = $1 ${filter} ORDER BY updated_at DESC`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createDiabetesProfile(tenantId: string, dto: CreateDiabetesProfileInput) {
    const patRes = await this.dbService.query<{
      first_name: string;
      last_name: string;
      mrn: string;
      date_of_birth: string;
      gender: string;
    }>(
      `SELECT first_name, last_name, mrn, date_of_birth, gender FROM cln_patients WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.patientId, tenantId],
      tenantId,
    );
    const patient = patRes.rows[0];
    if (!patient) throw new NotFoundException(`Patient '${dto.patientId}' not found`);

    const docRes = await this.dbService.query<{ first_name: string; last_name: string }>(
      `SELECT first_name, last_name FROM cln_practitioners WHERE id = $1 AND tenant_id = $2 LIMIT 1`,
      [dto.attendingDiabetologistId, tenantId],
      tenantId,
    );
    const docName = docRes.rows[0]
      ? `Dr. ${docRes.rows[0].first_name} ${docRes.rows[0].last_name}`.trim()
      : 'Attending Diabetologist';

    const id = `diab_${crypto.randomBytes(6).toString('hex')}`;
    try {
      const res = await this.dbService.query(
        `INSERT INTO his_diabetes_patient_profiles
         (id, tenant_id, branch_id, patient_id, patient_mrn, patient_name, date_of_birth, gender,
          diabetes_type, diagnosis_date, target_hba1c_percentage, current_regimen, comorbidities_json,
          attending_diabetologist_id, attending_diabetologist_name, last_foot_exam_date,
          last_retinal_exam_date, last_microalbumin_ratio_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         RETURNING *`,
        [
          id,
          tenantId,
          dto.branchId || 'br_main_system',
          dto.patientId,
          patient.mrn,
          `${patient.first_name} ${patient.last_name}`.trim(),
          patient.date_of_birth,
          patient.gender,
          dto.diabetesType,
          dto.diagnosisDate || new Date().toISOString().slice(0, 10),
          dto.targetHba1cPercentage ?? 7.0,
          dto.currentRegimen,
          JSON.stringify(dto.comorbidities || []),
          dto.attendingDiabetologistId,
          docName,
          dto.lastFootExamDate || null,
          dto.lastRetinalExamDate || null,
          dto.lastMicroalbuminRatioDate || null,
        ],
        tenantId,
      );
      return res.rows[0];
    } catch (err) {
      if ((err as { code?: string }).code === '23505') {
        throw new ConflictException(`Patient '${dto.patientId}' is already enrolled in Diabetes Care`);
      }
      throw err;
    }
  }

  async updateDiabetesProfile(tenantId: string, id: string, patch: Partial<CreateDiabetesProfileInput> & { status?: string }) {
    const res = await this.dbService.query(
      `UPDATE his_diabetes_patient_profiles SET
        target_hba1c_percentage = COALESCE($3, target_hba1c_percentage),
        current_regimen = COALESCE($4, current_regimen),
        last_foot_exam_date = COALESCE($5, last_foot_exam_date),
        last_retinal_exam_date = COALESCE($6, last_retinal_exam_date),
        last_microalbumin_ratio_date = COALESCE($7, last_microalbumin_ratio_date),
        status = COALESCE($8, status),
        updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING *`,
      [
        id,
        tenantId,
        patch.targetHba1cPercentage ?? null,
        patch.currentRegimen ?? null,
        patch.lastFootExamDate ?? null,
        patch.lastRetinalExamDate ?? null,
        patch.lastMicroalbuminRatioDate ?? null,
        patch.status ?? null,
      ],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Diabetes profile '${id}' not found`);
    return res.rows[0];
  }

  async listGlycemicLogs(tenantId: string, patientId?: string) {
    const params: unknown[] = [tenantId];
    const filter = patientId ? `AND patient_id = $2` : '';
    if (patientId) params.push(patientId);
    const res = await this.dbService.query(
      `SELECT * FROM his_diabetes_glycemic_logs WHERE tenant_id = $1 ${filter} ORDER BY measured_at DESC LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async createGlycemicLog(tenantId: string, dto: CreateGlycemicLogInput) {
    let profileId = dto.profileId;
    if (!profileId) {
      const profRes = await this.dbService.query<{ id: string }>(
        `SELECT id FROM his_diabetes_patient_profiles WHERE patient_id = $1 AND tenant_id = $2 LIMIT 1`,
        [dto.patientId, tenantId],
        tenantId,
      );
      profileId = profRes.rows[0]?.id;
    }
    if (!profileId) {
      throw new NotFoundException(`Diabetes Care profile not found for patient '${dto.patientId}'`);
    }

    const { flag, recommendation } = classifyGlycemicReading(dto.readingType, dto.glucoseValueMgDl);
    const id = `glog_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query(
      `INSERT INTO his_diabetes_glycemic_logs
       (id, tenant_id, patient_id, profile_id, measured_at, reading_type, glucose_value_mg_dl,
        insulin_dose_units, carbs_grams, flag, clinical_action_recommended, notes, source)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING *`,
      [
        id,
        tenantId,
        dto.patientId,
        profileId,
        dto.measuredAt || new Date().toISOString(),
        dto.readingType,
        dto.glucoseValueMgDl,
        dto.insulinDoseUnits ?? null,
        dto.carbsGrams ?? null,
        flag,
        recommendation,
        dto.notes || null,
        dto.source || 'POINT_OF_CARE',
      ],
      tenantId,
    );
    return res.rows[0];
  }
}
