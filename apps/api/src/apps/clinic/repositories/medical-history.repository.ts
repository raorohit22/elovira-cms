/**
 * @fileoverview Medical History & Allergies PostgreSQL Repository (Module 10)
 * @module apps/clinic/repositories/medical-history.repository
 */

import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DatabaseConnectionException } from '../../../infrastructure/database/database.exceptions';
import {
  AllergenType,
  AllergyRecord,
  AllergySeverity,
  AllergyStatus,
  MedicalHistoryRecord,
} from '../clinic.types';

interface HistoryRow {
  id: string;
  tenant_id: string;
  patient_id: string;
  past_medical: string | null;
  past_surgical: string | null;
  family_history: string | null;
  social_history: string | null;
  smoking_status: string | null;
  alcohol_use: string | null;
  chronic_conditions: string | null;
  created_at: string | Date;
  updated_at: string | Date;
}

interface AllergyRow {
  id: string;
  tenant_id: string;
  patient_id: string;
  allergen: string;
  allergen_type: AllergenType;
  severity: AllergySeverity;
  reaction: string;
  diagnosed_date: string | Date | null;
  status: AllergyStatus;
  created_at: string | Date;
  updated_at: string | Date;
}

@Injectable()
export class MedicalHistoryRepository {
  constructor(private readonly dbService: DatabaseService) {}

  private ensurePool(): void {
    if (!this.dbService.getPrimaryPool()) {
      throw new DatabaseConnectionException('Database pool offline');
    }
  }

  async getHistory(tenantId: string, patientId: string): Promise<MedicalHistoryRecord | null> {
    this.ensurePool();
    const res = await this.dbService.query<HistoryRow>(
      `SELECT * FROM cln_medical_histories WHERE tenant_id = $1 AND patient_id = $2 LIMIT 1`,
      [tenantId, patientId],
      tenantId,
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      pastMedical: r.past_medical ?? undefined,
      pastSurgical: r.past_surgical ?? undefined,
      familyHistory: r.family_history ?? undefined,
      socialHistory: r.social_history ?? undefined,
      smokingStatus: r.smoking_status ?? undefined,
      alcoholUse: r.alcohol_use ?? undefined,
      chronicConditions: r.chronic_conditions ?? undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async upsertHistory(
    tenantId: string,
    patientId: string,
    patch: Partial<MedicalHistoryRecord>,
  ): Promise<MedicalHistoryRecord> {
    this.ensurePool();
    const id = `mh_${crypto.randomBytes(8).toString('hex')}`;
    const res = await this.dbService.query<HistoryRow>(
      `INSERT INTO cln_medical_histories (
        id, tenant_id, patient_id, past_medical, past_surgical, family_history,
        social_history, smoking_status, alcohol_use, chronic_conditions, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
      ON CONFLICT (tenant_id, patient_id) DO UPDATE SET
        past_medical = COALESCE(EXCLUDED.past_medical, cln_medical_histories.past_medical),
        past_surgical = COALESCE(EXCLUDED.past_surgical, cln_medical_histories.past_surgical),
        family_history = COALESCE(EXCLUDED.family_history, cln_medical_histories.family_history),
        social_history = COALESCE(EXCLUDED.social_history, cln_medical_histories.social_history),
        smoking_status = COALESCE(EXCLUDED.smoking_status, cln_medical_histories.smoking_status),
        alcohol_use = COALESCE(EXCLUDED.alcohol_use, cln_medical_histories.alcohol_use),
        chronic_conditions = COALESCE(EXCLUDED.chronic_conditions, cln_medical_histories.chronic_conditions),
        updated_at = NOW()
      RETURNING *`,
      [
        id,
        tenantId,
        patientId,
        patch.pastMedical ?? null,
        patch.pastSurgical ?? null,
        patch.familyHistory ?? null,
        patch.socialHistory ?? null,
        patch.smokingStatus ?? 'NON_SMOKER',
        patch.alcoholUse ?? 'NONE',
        patch.chronicConditions ?? null,
      ],
      tenantId,
    );
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      pastMedical: r.past_medical ?? undefined,
      pastSurgical: r.past_surgical ?? undefined,
      familyHistory: r.family_history ?? undefined,
      socialHistory: r.social_history ?? undefined,
      smokingStatus: r.smoking_status ?? undefined,
      alcoholUse: r.alcohol_use ?? undefined,
      chronicConditions: r.chronic_conditions ?? undefined,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listAllergies(tenantId: string, patientId: string): Promise<AllergyRecord[]> {
    this.ensurePool();
    const res = await this.dbService.query<AllergyRow>(
      `SELECT * FROM cln_allergies WHERE tenant_id = $1 AND patient_id = $2 ORDER BY created_at DESC`,
      [tenantId, patientId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      allergen: r.allergen,
      allergenType: r.allergen_type,
      severity: r.severity,
      reaction: r.reaction,
      diagnosedDate: r.diagnosed_date ? new Date(r.diagnosed_date).toISOString().slice(0, 10) : undefined,
      status: r.status,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    }));
  }

  async addAllergy(
    tenantId: string,
    patientId: string,
    input: {
      allergen: string;
      allergenType?: AllergenType;
      severity?: AllergySeverity;
      reaction: string;
      diagnosedDate?: string;
    },
  ): Promise<AllergyRecord> {
    this.ensurePool();
    const id = `alg_${crypto.randomBytes(8).toString('hex')}`;
    const res = await this.dbService.query<AllergyRow>(
      `INSERT INTO cln_allergies (
        id, tenant_id, patient_id, allergen, allergen_type, severity, reaction, diagnosed_date, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE', NOW(), NOW())
      RETURNING *`,
      [
        id,
        tenantId,
        patientId,
        input.allergen.trim(),
        input.allergenType || 'DRUG',
        input.severity || 'MODERATE',
        input.reaction.trim(),
        input.diagnosedDate || null,
      ],
      tenantId,
    );
    const r = res.rows[0];
    return {
      id: r.id,
      tenantId: r.tenant_id,
      patientId: r.patient_id,
      allergen: r.allergen,
      allergenType: r.allergen_type,
      severity: r.severity,
      reaction: r.reaction,
      diagnosedDate: r.diagnosed_date ? new Date(r.diagnosed_date).toISOString().slice(0, 10) : undefined,
      status: r.status,
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async updateAllergyStatus(
    tenantId: string,
    patientId: string,
    allergyId: string,
    status: AllergyStatus,
  ): Promise<boolean> {
    this.ensurePool();
    const res = await this.dbService.query(
      `UPDATE cln_allergies SET status = $1, updated_at = NOW() WHERE tenant_id = $2 AND patient_id = $3 AND id = $4`,
      [status, tenantId, patientId, allergyId],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }
}
