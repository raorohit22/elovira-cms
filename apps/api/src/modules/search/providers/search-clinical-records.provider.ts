/**
 * @fileoverview Extended Clinical Search Provider (Diagnoses, Vitals, Allergies, Referrals, Notes, Lab Tests)
 * @module modules/search/providers/search-clinical-records.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendBranchScopeCondition,
  appendDateCondition,
  appendStatusCondition,
  appendTextSearchCondition,
  computeRelevanceRank,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class ClinicalRecordsSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'clinical-records';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['clinical'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'diagnosis', 'vital', 'allergy', 'referral', 'medical_record', 'lab_test',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Array<Promise<SearchResultItem[]>> = [];

    if (shouldExecuteEntity(ctx, 'clinical', 'diagnosis') && hasSearchPermission(ctx, ['clinic:diagnoses:read', 'clinic:encounters:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchDiagnoses(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'vital') && hasSearchPermission(ctx, ['clinic:vitals:read', 'clinic:patients:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchVitals(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'allergy') && hasSearchPermission(ctx, ['clinic:allergies:read', 'clinic:patients:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchAllergies(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'referral') && hasSearchPermission(ctx, ['clinic:referrals:read', 'clinic:patients:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchReferrals(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'medical_record') && hasSearchPermission(ctx, ['clinic:notes:read', 'clinic:patients:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchNursingNotes(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'lab_test') && hasSearchPermission(ctx, ['clinic:lab:read'])) {
      tasks.push(this.searchLabTests(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchDiagnoses(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['d.tenant_id = $1'];
    appendDateCondition(conditions, params, ctx, 'd.created_at');
    appendTextSearchCondition(conditions, params, ['d.diagnosis_name', 'd.icd10_code', "p.first_name || ' ' || p.last_name", 'p.mrn'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT d.id, d.patient_id, d.icd10_code, d.diagnosis_name, d.ranking, d.certainty, d.created_at,
              p.first_name, p.last_name, p.mrn
       FROM cln_diagnoses d LEFT JOIN cln_patients p ON p.id = d.patient_id
       WHERE ${conditions.join(' AND ')} ORDER BY d.created_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.icd10_code || r.id);
      const patient = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const title = `${String(r.diagnosis_name)} (${code})`;
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: title, exactIdentifiers: [String(r.id), code, String(r.mrn || '')], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'diagnosis',
        category: 'clinical',
        title,
        subtitle: `${patient} • ${formatHumanLabel(String(r.certainty || 'Confirmed'))}`,
        code,
        status: formatHumanLabel(String(r.ranking || 'Primary')),
        metadata: [{ label: 'MRN', value: String(r.mrn || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_diag_pat', label: 'Patient Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }

  private async searchVitals(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['v.tenant_id = $1'];
    appendBranchScopeCondition(conditions, params, ctx, 'v.branch_id');
    appendDateCondition(conditions, params, ctx, 'v.recorded_at');
    appendTextSearchCondition(conditions, params, ['v.patient_name', 'v.patient_mrn', 'v.recorded_by_name', 'v.clinical_notes'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT v.id, v.patient_id, v.patient_name, v.patient_mrn, v.systolic_bp, v.diastolic_bp, v.heart_rate, v.spo2_percentage, v.news2_risk_level, v.is_panic_value, v.recorded_at
       FROM his_patient_vitals v WHERE ${conditions.join(' AND ')} ORDER BY v.recorded_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const patient = String(r.patient_name || 'Patient');
      const bp = r.systolic_bp && r.diastolic_bp ? `BP ${r.systolic_bp}/${r.diastolic_bp}` : '';
      const hr = r.heart_rate ? `HR ${r.heart_rate}` : '';
      const spo2 = r.spo2_percentage ? `SpO2 ${r.spo2_percentage}%` : '';
      const readingSummary = [bp, hr, spo2].filter(Boolean).join(' • ') || 'Vitals recorded';
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `${patient} — Vitals`, exactIdentifiers: [String(r.id), String(r.patient_mrn || '')], updatedAt: r.recorded_at as string });
      return {
        id: String(r.id),
        entityType: 'vital',
        category: 'clinical',
        title: `${patient} — ${readingSummary}`,
        subtitle: `Recorded ${formatShortDate(r.recorded_at as string)}`,
        code: r.patient_mrn ? String(r.patient_mrn) : undefined,
        status: r.is_panic_value ? 'Critical' : formatHumanLabel(String(r.news2_risk_level || 'Recorded')),
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_vit_pat', label: 'View Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.recorded_at)).toISOString(),
      };
    });
  }

  private async searchAllergies(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['a.tenant_id = $1'];
    appendTextSearchCondition(conditions, params, ['a.allergen', 'a.category', "p.first_name || ' ' || p.last_name", 'p.mrn'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT a.id, a.patient_id, a.allergen, a.category, a.criticality, a.clinical_status, a.updated_at,
              p.first_name, p.last_name, p.mrn
       FROM his_patient_allergies a LEFT JOIN cln_patients p ON p.id = a.patient_id
       WHERE ${conditions.join(' AND ')} ORDER BY a.updated_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const patient = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const title = `${String(r.allergen)} Allergy — ${patient}`;
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: title, exactIdentifiers: [String(r.id), String(r.mrn || '')], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'allergy',
        category: 'clinical',
        title,
        subtitle: `${formatHumanLabel(String(r.category || 'Clinical'))} • Criticality: ${formatHumanLabel(String(r.criticality || 'Moderate'))}`,
        code: r.mrn ? String(r.mrn) : undefined,
        status: formatHumanLabel(String(r.clinical_status || 'Active')),
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_alg_pat', label: 'View Allergies', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchReferrals(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];
    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(conditions, params, ['referral_number', 'patient_name', 'clinical_reason'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, referral_number, patient_id, patient_name, clinical_reason, urgency, status, updated_at
       FROM his_inter_facility_referrals WHERE ${conditions.join(' AND ')} ORDER BY updated_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.referral_number || r.id);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `Referral ${code} — ${String(r.patient_name)}`, exactIdentifiers: [String(r.id), code], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'referral',
        category: 'clinical',
        title: `Referral — ${String(r.patient_name)}`,
        subtitle: `${formatHumanLabel(String(r.urgency || 'Routine'))} • ${String(r.clinical_reason || '').slice(0, 70)}`,
        code,
        status: formatHumanLabel(String(r.status || 'Pending')),
        metadata: [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_ref_pat', label: 'Open Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchNursingNotes(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];
    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(conditions, params, ['patient_name', 'note_type', 'author_name', 'content'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, patient_id, patient_name, note_type, author_name, content, status, updated_at
       FROM cln_nursing_notes WHERE ${conditions.join(' AND ')} ORDER BY updated_at DESC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const patient = String(r.patient_name || 'Patient');
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: `${patient} — Clinical Note`, exactIdentifiers: [String(r.id)], updatedAt: r.updated_at as string });
      return {
        id: String(r.id),
        entityType: 'medical_record',
        category: 'clinical',
        title: `${patient} — ${formatHumanLabel(String(r.note_type || 'Clinical Note'))}`,
        subtitle: `By ${String(r.author_name || 'Clinician')} • ${String(r.content || '').slice(0, 70)}`,
        status: formatHumanLabel(String(r.status || 'Finalized')),
        metadata: [{ label: 'Updated', value: formatShortDate(r.updated_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_note_pat', label: 'Open Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchLabTests(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1', 'is_active = true'];
    appendTextSearchCondition(conditions, params, ['test_name', 'test_code', 'category', 'specimen_type'], term, ctx.fuzzy, ctx.hasPgTrgm);
    params.push(ctx.limitPerEntity);

    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, test_code, test_name, category, specimen_type, price, created_at
       FROM cln_lab_tests WHERE ${conditions.join(' AND ')} ORDER BY test_name ASC LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.test_code || r.id);
      const name = String(r.test_name);
      const rank = computeRelevanceRank({ queryText: term, primaryTitle: name, exactIdentifiers: [String(r.id), code], updatedAt: r.created_at as string });
      return {
        id: String(r.id),
        entityType: 'lab_test',
        category: 'clinical',
        title: name,
        subtitle: `${formatHumanLabel(String(r.category || 'Laboratory'))} • ${String(r.specimen_type || 'Specimen')}`,
        code,
        status: 'Active',
        metadata: [{ label: 'Price', value: `$${Number(r.price || 0).toFixed(2)}` }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinical/lab-tests?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_lab_test', label: 'View Lab Catalog', href: `/clinical/lab-tests?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }
}
