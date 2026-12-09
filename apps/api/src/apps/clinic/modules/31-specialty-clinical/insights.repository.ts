/**
 * @fileoverview Live Clinical Decision Support (CDS) Insights Repository
 * @module apps/clinic/modules/31-specialty-clinical/insights.repository
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../../../infrastructure/database/database.service';

export interface ClinicalInsightRecord {
  id: string;
  tenant_id: string;
  branch_id: string | null;
  patient_id: string;
  patient_name: string;
  patient_mrn: string;
  insight_type: string;
  severity: string;
  title: string;
  description: string;
  evidence_data_json: Record<string, unknown>;
  recommended_action: string;
  status: string;
  override_reason: string | null;
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  created_at: string;
}

@Injectable()
export class InsightsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async evaluateAndSyncInsights(tenantId: string): Promise<ClinicalInsightRecord[]> {
    const highMews = await this.dbService.query<{
      id: string;
      branch_id: string | null;
      patient_id: string;
      patient_name: string;
      patient_mrn: string;
      mews_score: number;
      chief_complaint: string;
    }>(
      `SELECT id, branch_id, patient_id, patient_name, patient_mrn, mews_score, chief_complaint
       FROM his_clinical_assessments
       WHERE tenant_id = $1 AND mews_score >= 4
       ORDER BY created_at DESC LIMIT 25`,
      [tenantId],
      tenantId,
    );

    for (const row of highMews.rows) {
      await this.upsertInsight(tenantId, {
        id: `ins_mews_${row.id}`,
        branchId: row.branch_id,
        patientId: row.patient_id,
        patientName: row.patient_name,
        patientMrn: row.patient_mrn,
        insightType: 'EARLY_WARNING_MEWS',
        severity: row.mews_score >= 6 ? 'CRITICAL' : 'HIGH',
        title: `Elevated MEWS Score (${row.mews_score}) Alert`,
        description: `Patient presented with "${row.chief_complaint}" and physiological deterioration score ${row.mews_score}.`,
        evidence: { assessmentId: row.id, mewsScore: row.mews_score },
        recommendedAction: 'Initiate immediate physician bedside review, repeat vitals Q15m, and consider sepsis bundle.',
      });
    }

    const criticalLogs = await this.dbService.query<{
      id: string;
      patient_id: string;
      glucose_value_mg_dl: string | number;
      flag: string;
      clinical_action_recommended: string;
      patient_name: string;
      patient_mrn: string;
      branch_id: string;
    }>(
      `SELECT l.id, l.patient_id, l.glucose_value_mg_dl, l.flag, l.clinical_action_recommended,
              p.patient_name, p.patient_mrn, p.branch_id
       FROM his_diabetes_glycemic_logs l
       JOIN his_diabetes_patient_profiles p ON p.id = l.profile_id
       WHERE l.tenant_id = $1 AND l.flag IN ('HYPOGLYCEMIC', 'CRITICAL_HIGH')
       ORDER BY l.measured_at DESC LIMIT 25`,
      [tenantId],
      tenantId,
    );

    for (const log of criticalLogs.rows) {
      await this.upsertInsight(tenantId, {
        id: `ins_gly_${log.id}`,
        branchId: log.branch_id,
        patientId: log.patient_id,
        patientName: log.patient_name,
        patientMrn: log.patient_mrn,
        insightType: 'GLYCEMIC_CRITICAL_EXCURSION',
        severity: 'CRITICAL',
        title: `Critical Glycemic Event (${Number(log.glucose_value_mg_dl)} mg/dL - ${log.flag})`,
        description: `Recorded abnormal capillary glucose of ${Number(log.glucose_value_mg_dl)} mg/dL requiring immediate intervention.`,
        evidence: { glycemicLogId: log.id, flag: log.flag, glucoseMgDl: Number(log.glucose_value_mg_dl) },
        recommendedAction: log.clinical_action_recommended,
      });
    }

    const overdueProfiles = await this.dbService.query<{
      id: string;
      branch_id: string;
      patient_id: string;
      patient_name: string;
      patient_mrn: string;
    }>(
      `SELECT id, branch_id, patient_id, patient_name, patient_mrn
       FROM his_diabetes_patient_profiles
       WHERE tenant_id = $1
         AND (last_retinal_exam_date IS NULL OR last_foot_exam_date IS NULL
              OR last_retinal_exam_date < CURRENT_DATE - INTERVAL '365 days')
       LIMIT 25`,
      [tenantId],
      tenantId,
    );

    for (const prof of overdueProfiles.rows) {
      await this.upsertInsight(tenantId, {
        id: `ins_diab_scr_${prof.id}`,
        branchId: prof.branch_id,
        patientId: prof.patient_id,
        patientName: prof.patient_name,
        patientMrn: prof.patient_mrn,
        insightType: 'DIABETES_CARE_GAP',
        severity: 'WARNING',
        title: 'Annual Retinal / Foot Screening Overdue',
        description: 'Chronic diabetes profile lacks documented retinal or comprehensive foot exam within 12 months.',
        evidence: { diabetesProfileId: prof.id },
        recommendedAction: 'Order dilated fundoscopy and monofilament neuropathy screen at next visit.',
      });
    }

    return this.listInsights(tenantId);
  }

  private async upsertInsight(tenantId: string, item: {
    id: string;
    branchId: string | null;
    patientId: string;
    patientName: string;
    patientMrn: string;
    insightType: string;
    severity: string;
    title: string;
    description: string;
    evidence: Record<string, unknown>;
    recommendedAction: string;
  }): Promise<void> {
    await this.dbService.query(
      `INSERT INTO his_clinical_insights
       (id, tenant_id, branch_id, patient_id, patient_name, patient_mrn, insight_type, severity,
        title, description, evidence_data_json, recommended_action, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'ACTIVE')
       ON CONFLICT (id) DO NOTHING`,
      [
        item.id,
        tenantId,
        item.branchId,
        item.patientId,
        item.patientName,
        item.patientMrn,
        item.insightType,
        item.severity,
        item.title,
        item.description,
        JSON.stringify(item.evidence),
        item.recommendedAction,
      ],
      tenantId,
    );
  }

  async listInsights(tenantId: string, patientId?: string): Promise<ClinicalInsightRecord[]> {
    const params: unknown[] = [tenantId];
    const filter = patientId ? `AND patient_id = $2` : '';
    if (patientId) params.push(patientId);
    const res = await this.dbService.query<ClinicalInsightRecord>(
      `SELECT * FROM his_clinical_insights WHERE tenant_id = $1 ${filter} ORDER BY created_at DESC LIMIT 100`,
      params,
      tenantId,
    );
    return res.rows;
  }

  async acknowledgeInsight(
    tenantId: string,
    id: string,
    actorId: string,
    overrideReason?: string,
    status: 'ACKNOWLEDGED' | 'OVERRIDDEN' = 'ACKNOWLEDGED',
  ): Promise<ClinicalInsightRecord> {
    const res = await this.dbService.query<ClinicalInsightRecord>(
      `UPDATE his_clinical_insights
       SET status = $3,
           override_reason = COALESCE($4, override_reason),
           acknowledged_by = $5,
           acknowledged_at = NOW(),
           updated_at = NOW()
       WHERE id = $1 AND tenant_id = $2
       RETURNING *`,
      [id, tenantId, status, overrideReason || null, actorId],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Clinical insight '${id}' not found`);
    return res.rows[0];
  }
}
