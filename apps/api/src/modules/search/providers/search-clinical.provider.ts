/**
 * @fileoverview Clinical Care Search Provider (Encounters, Assessments, Prescriptions)
 * @module modules/search/providers/search-clinical.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendBranchOperatorCondition,
  appendBranchScopeCondition,
  appendDateCondition,
  appendStatusCondition,
  appendTextSearchCondition,
  computeRelevanceRank,
  filterAuthorizedActions,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class ClinicalSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'clinical';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['clinical'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'encounter',
    'assessment',
    'prescription',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'clinical', 'encounter') && hasSearchPermission(ctx, ['clinic:encounters:read'])) {
      tasks.push(this.searchEncounters(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'assessment') && hasSearchPermission(ctx, ['clinic:encounters:read'])) {
      tasks.push(this.searchAssessments(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'prescription') && hasSearchPermission(ctx, ['clinic:prescriptions:read', 'clinic:doctor-portal:read'])) {
      tasks.push(this.searchPrescriptions(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchEncounters(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['e.tenant_id = $1'];

    appendBranchScopeCondition(conditions, params, ctx, 'e.branch_id');
    appendStatusCondition(conditions, params, ctx, 'e.status');
    appendDateCondition(conditions, params, ctx, 'e.start_time');
    appendTextSearchCondition(
      conditions,
      params,
      ['e.encounter_number', 'e.chief_complaint', "p.first_name || ' ' || p.last_name", 'p.mrn'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT e.id, e.encounter_number, e.patient_id, e.encounter_type, e.chief_complaint, e.status, e.start_time, e.updated_at,
              p.first_name, p.last_name, p.mrn
       FROM cln_encounters e
       LEFT JOIN cln_patients p ON p.id = e.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY e.start_time DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.encounter_number || r.id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${patientName} — ${String(r.chief_complaint || 'Clinical Encounter')}`,
        exactIdentifiers: [String(r.id), code, String(r.mrn || '')],
        secondaryFields: [{ field: 'complaint', value: String(r.chief_complaint || '') }],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'encounter',
        category: 'clinical',
        title: `${patientName} — ${String(r.chief_complaint || 'Clinical Encounter')}`,
        subtitle: `Encounter ${code} • ${formatHumanLabel(String(r.encounter_type || ''), 'Consultation')}`,
        code,
        status: String(r.status || 'IN_PROGRESS'),
        metadata: [
          { label: 'MRN', value: String(r.mrn || '—') },
          { label: 'Date', value: formatShortDate(r.start_time as string) },
        ],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'view_chart', label: 'Open Patient Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchAssessments(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['a.tenant_id = $1'];

    if (!ctx.isSuperAdmin && !ctx.allowedBranches.includes('*')) {
      params.push(ctx.allowedBranches);
      conditions.push(`(a.branch_id IS NULL OR a.branch_id = ANY($${params.length}::text[]))`);
    }
    if (ctx.activeBranchId) {
      params.push(ctx.activeBranchId);
      conditions.push(`(a.branch_id IS NULL OR a.branch_id = $${params.length})`);
    }
    appendBranchOperatorCondition(conditions, params, ctx, 'a.branch_id');
    appendStatusCondition(conditions, params, ctx, 'a.status');
    appendDateCondition(conditions, params, ctx, 'a.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['a.patient_name', 'a.assessment_code', 'a.patient_mrn', 'a.chief_complaint', 'a.specialty'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT a.id, a.assessment_code, a.patient_name, a.patient_mrn, a.specialty, a.acuity_level, a.status, a.updated_at
       FROM his_clinical_assessments a
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.assessment_code || r.id);
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${String(r.patient_name)} — ${String(r.specialty)}`,
        exactIdentifiers: [String(r.id), code, String(r.patient_mrn || '')],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'assessment',
        category: 'clinical',
        title: `${String(r.patient_name)} — Clinical Assessment`,
        subtitle: `${formatHumanLabel(String(r.specialty || ''), 'General')} • Acuity: ${formatHumanLabel(String(r.acuity_level || ''), 'Standard')}`,
        code,
        status: String(r.status || 'COMPLETED'),
        metadata: [{ label: 'MRN', value: String(r.patient_mrn || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinical/assessments?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_assess', label: 'Open Assessment', href: `/clinical/assessments?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchPrescriptions(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['rx.tenant_id = $1'];

    const hasBroadRx = hasSearchPermission(ctx, ['clinic:prescriptions:read']);
    if (!hasBroadRx) {
      if (!ctx.linkedPractitionerId) return [];
      params.push(ctx.linkedPractitionerId);
      conditions.push(`rx.practitioner_id = $${params.length}`);
    }

    appendStatusCondition(conditions, params, ctx, 'rx.status');
    appendDateCondition(conditions, params, ctx, 'rx.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['rx.prescription_number', "p.first_name || ' ' || p.last_name", 'p.mrn', 'rx.notes'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT rx.id, rx.prescription_number, rx.patient_id, rx.status, rx.updated_at,
              p.first_name, p.last_name, p.mrn
       FROM cln_prescriptions rx
       LEFT JOIN cln_patients p ON p.id = rx.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY rx.updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.prescription_number || r.id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${patientName} — Rx ${code}`,
        exactIdentifiers: [String(r.id), code, String(r.mrn || '')],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'prescription',
        category: 'clinical',
        title: `${patientName} — Prescription ${code}`,
        subtitle: `MRN: ${String(r.mrn || '—')}`,
        code,
        status: String(r.status || 'ISSUED'),
        metadata: [{ label: 'Updated', value: formatShortDate(r.updated_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/doctors-prescriptions?q=${encodeURIComponent(code)}`,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_rx', label: 'Open Prescriptions', href: `/doctors-prescriptions?q=${encodeURIComponent(code)}`, intent: 'primary' },
          { id: 'open_pat', label: 'Patient Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, requiredPermissions: ['clinic:patients:read'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }
}
