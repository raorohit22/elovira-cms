/**
 * @fileoverview Diagnostics, Pharmacy & Documents Search Provider
 * @module modules/search/providers/search-diagnostics-pharmacy.provider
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
export class DiagnosticsPharmacySearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'diagnostics-pharmacy';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['clinical'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'lab_order',
    'radiology_order',
    'medicine',
    'document',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'clinical', 'lab_order') && hasSearchPermission(ctx, ['clinic:lab:read'])) {
      tasks.push(this.searchLabOrders(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'radiology_order') && hasSearchPermission(ctx, ['clinic:radiology:read'])) {
      tasks.push(this.searchRadiologyOrders(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'medicine') && hasSearchPermission(ctx, ['clinic:pharmacy:read'])) {
      tasks.push(this.searchMedicines(ctx));
    }
    if (shouldExecuteEntity(ctx, 'clinical', 'document') && hasSearchPermission(ctx, ['clinic:documents:read'])) {
      tasks.push(this.searchDocuments(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchLabOrders(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['o.tenant_id = $1'];

    appendStatusCondition(conditions, params, ctx, 'o.status');
    appendDateCondition(conditions, params, ctx, 'o.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['o.order_number', 't.test_name', 't.test_code', "p.first_name || ' ' || p.last_name", 'p.mrn'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT o.id, o.order_number, o.status, o.result_interpretation, o.updated_at,
              t.test_name, t.category, p.first_name, p.last_name, p.mrn
       FROM cln_lab_orders o
       JOIN cln_lab_tests t ON t.id = o.test_id
       LEFT JOIN cln_patients p ON p.id = o.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY o.updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.order_number || r.id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const title = `${String(r.test_name)} — ${patientName}`;
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: title,
        exactIdentifiers: [String(r.id), code, String(r.mrn || '')],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'lab_order',
        category: 'clinical',
        title,
        subtitle: `${formatHumanLabel(String(r.category || ''), 'Lab')} • Order ${code}`,
        code,
        status: String(r.status || 'ORDERED'),
        metadata: [
          { label: 'MRN', value: String(r.mrn || '—') },
          ...(r.result_interpretation ? [{ label: 'Result', value: String(r.result_interpretation) }] : []),
        ],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinical/lab-reports?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_lab', label: 'View Lab Report', href: `/clinical/lab-reports?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchRadiologyOrders(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    appendBranchScopeCondition(conditions, params, ctx, 'branch_id');
    appendStatusCondition(conditions, params, ctx, 'status');
    appendDateCondition(conditions, params, ctx, 'created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['patient_name', 'order_number', 'accession_number', 'procedure_name', 'modality', 'patient_mrn'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, order_number, accession_number, patient_name, patient_mrn, modality, procedure_name, status, updated_at
       FROM his_radiology_orders
       WHERE ${conditions.join(' AND ')}
       ORDER BY updated_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.order_number || r.id);
      const title = `${String(r.procedure_name)} — ${String(r.patient_name)}`;
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: title,
        exactIdentifiers: [String(r.id), code, String(r.accession_number || ''), String(r.patient_mrn || '')],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'radiology_order',
        category: 'clinical',
        title,
        subtitle: `${formatHumanLabel(String(r.modality || ''), 'Imaging')} • Accession ${String(r.accession_number || '—')}`,
        code,
        status: String(r.status || 'ORDERED'),
        metadata: [{ label: 'MRN', value: String(r.patient_mrn || '—') }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinical/imaging-radiology?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_ris', label: 'Open Imaging', href: `/clinical/imaging-radiology?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchMedicines(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1', 'is_active = true'];

    appendTextSearchCondition(
      conditions,
      params,
      ['item_name', 'item_code', 'generic_name', 'dosage_form'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, item_code, item_name, generic_name, dosage_form, strength, current_stock, reorder_level, updated_at
       FROM cln_pharmacy_items
       WHERE ${conditions.join(' AND ')}
       ORDER BY item_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const code = String(r.item_code || r.id);
      const name = String(r.item_name);
      const stock = Number(r.current_stock || 0);
      const reorder = Number(r.reorder_level || 10);
      const stockStatus = stock <= 0 ? 'Out of Stock' : stock <= reorder ? 'Low Stock' : 'In Stock';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: name,
        exactIdentifiers: [String(r.id), code],
        secondaryFields: [{ field: 'genericName', value: String(r.generic_name || '') }],
        updatedAt: r.updated_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'medicine',
        category: 'clinical',
        title: `${name}${r.strength ? ` (${String(r.strength)})` : ''}`,
        subtitle: `${String(r.generic_name || formatHumanLabel(String(r.dosage_form || ''), 'Medication'))} • Stock: ${stock}`,
        code,
        status: stockStatus,
        metadata: [
          { label: 'Form', value: r.dosage_form ? formatHumanLabel(String(r.dosage_form)) : '—' },
          { label: 'On Hand', value: String(stock) },
        ],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/pharmacy/medicines?q=${encodeURIComponent(code)}`,
        actions: [{ id: 'open_med', label: 'Open Inventory', href: `/pharmacy/medicines?q=${encodeURIComponent(code)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }

  private async searchDocuments(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['d.tenant_id = $1'];

    appendDateCondition(conditions, params, ctx, 'd.created_at');
    appendTextSearchCondition(
      conditions,
      params,
      ['d.document_name', 'd.document_category', "p.first_name || ' ' || p.last_name", 'p.mrn'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT d.id, d.patient_id, d.document_name, d.document_category, d.created_at,
              p.first_name, p.last_name, p.mrn
       FROM cln_documents d
       LEFT JOIN cln_patients p ON p.id = d.patient_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY d.created_at DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      const title = String(r.document_name || 'Clinical Document');
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: title,
        exactIdentifiers: [String(r.id), String(r.mrn || '')],
        secondaryFields: [{ field: 'patient', value: patientName }],
        updatedAt: r.created_at as string,
      });

      return {
        id: String(r.id),
        entityType: 'document',
        category: 'clinical',
        title,
        subtitle: `${patientName} • ${formatHumanLabel(String(r.document_category || ''), 'Clinical Note')}`,
        code: String(r.mrn || ''),
        status: String(r.document_category || 'DOCUMENT'),
        metadata: [{ label: 'Uploaded', value: formatShortDate(r.created_at as string) }],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_doc_pat', label: 'View Patient Files', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    });
  }
}
