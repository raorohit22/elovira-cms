/**
 * @fileoverview Directory Search Provider (Patients, Practitioners, Clinic Branches)
 * @module modules/search/providers/search-directory.provider
 */

import { Injectable } from '@nestjs/common';
import type { GlobalSearchCategory, GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { GlobalSearchProvider, SearchExecutionContext } from '../global-search.types';
import {
  appendBranchOperatorCondition,
  appendBranchScopeCondition,
  appendDateCondition,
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
export class DirectorySearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'directory';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = [
    'patients',
    'staff',
    'administration',
  ];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = [
    'patient',
    'practitioner',
    'branch',
  ];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (shouldExecuteEntity(ctx, 'patients', 'patient') && hasSearchPermission(ctx, ['clinic:patients:read'])) {
      tasks.push(this.searchPatients(ctx));
    }
    if (
      shouldExecuteEntity(ctx, 'staff', 'practitioner') &&
      hasSearchPermission(ctx, ['clinic:practitioners:read', 'clinic:appointments:read', 'clinic:encounters:read'])
    ) {
      tasks.push(this.searchPractitioners(ctx));
    }
    if (shouldExecuteEntity(ctx, 'administration', 'branch') && hasSearchPermission(ctx, ['clinic:branches:read'])) {
      tasks.push(this.searchBranches(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchPatients(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['p.tenant_id = $1'];
    const upperStatuses = ctx.statuses.map((s) => s.toUpperCase());

    if (upperStatuses.includes('ACTIVE')) conditions.push('p.is_active = true');
    else if (upperStatuses.includes('INACTIVE')) conditions.push('p.is_active = false');

    appendDateCondition(conditions, params, ctx, 'p.updated_at');
    appendTextSearchCondition(
      conditions,
      params,
      ["p.first_name || ' ' || p.last_name", 'p.mrn', 'p.phone', 'p.email', 'p.national_id', 'p.city'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const sql = `
      SELECT p.id, p.mrn, p.first_name, p.last_name, p.gender, p.phone, p.email, p.city, p.is_active, p.updated_at,
             DATE_PART('year', AGE(p.date_of_birth))::int AS age
      FROM cln_patients p
      WHERE ${conditions.join(' AND ')}
      ORDER BY p.updated_at DESC
      LIMIT $${params.length}
    `;
    const res = await this.dbService.query<Record<string, unknown>>(sql, params, ctx.tenantId);
    return res.rows.map((r) => this.mapPatientRow(ctx, term, r));
  }

  private mapPatientRow(
    ctx: SearchExecutionContext,
    term: string,
    r: Record<string, unknown>,
  ): SearchResultItem {
    const id = String(r.id);
    const mrn = String(r.mrn || '');
    const fullName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim();
    const genderLabel = String(r.gender || 'Unknown').toLowerCase().replace(/^./, (c) => c.toUpperCase());
    const rank = computeRelevanceRank({
      queryText: term,
      primaryTitle: fullName,
      exactIdentifiers: [id, mrn, String(r.phone || ''), String(r.email || '')],
      secondaryFields: [
        { field: 'phone', value: String(r.phone || '') },
        { field: 'email', value: String(r.email || '') },
        { field: 'city', value: String(r.city || '') },
      ],
      updatedAt: r.updated_at as string,
      hasOperatorMatch: Boolean(ctx.parsed.operators.patient),
    });

    return {
      id,
      entityType: 'patient',
      category: 'patients',
      title: fullName,
      subtitle: `Patient ID: ${mrn}`,
      code: mrn,
      status: r.is_active ? 'Active' : 'Inactive',
      metadata: [
        { label: 'Age', value: String(r.age ?? '—') },
        { label: 'Gender', value: genderLabel },
        { label: 'Phone', value: String(r.phone || '—') },
        { label: 'Updated', value: formatShortDate(r.updated_at as string) },
      ],
      matchedFields: rank.matchedFields,
      score: rank.score,
      matchTier: rank.matchTier,
      href: `/clinic/patients/patient-details?id=${encodeURIComponent(id)}`,
      actions: filterAuthorizedActions(ctx, [
        { id: 'open_profile', label: 'Open Profile', href: `/clinic/patients/patient-details?id=${encodeURIComponent(id)}`, intent: 'primary' },
        { id: 'book_appt', label: 'Book Appointment', href: `/receptionist-new-appointment?patientId=${encodeURIComponent(id)}`, requiredPermissions: ['clinic:appointments:write'] },
      ]),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  private async searchPractitioners(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.doctor);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['pr.tenant_id = $1'];

    if (!ctx.isSuperAdmin && !ctx.allowedBranches.includes('*')) {
      params.push(ctx.allowedBranches);
      conditions.push(`(pr.default_branch_id IS NULL OR pr.default_branch_id = ANY($${params.length}::text[]))`);
    }
    if (ctx.activeBranchId) {
      params.push(ctx.activeBranchId);
      conditions.push(`(pr.default_branch_id IS NULL OR pr.default_branch_id = $${params.length})`);
    }
    appendBranchOperatorCondition(conditions, params, ctx, 'pr.default_branch_id', ['b.name', 'b.code']);
    const upper = ctx.statuses.map((s) => s.toUpperCase());
    if (upper.includes('ACTIVE')) conditions.push('pr.is_active = true');
    else if (upper.includes('INACTIVE')) conditions.push('pr.is_active = false');

    appendTextSearchCondition(
      conditions,
      params,
      ["pr.first_name || ' ' || pr.last_name", 'pr.license_number', 'pr.specialty', 'pr.email', 'pr.phone'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT pr.id, pr.license_number, pr.first_name, pr.last_name, pr.specialty, pr.default_branch_id,
              pr.is_active, pr.email, pr.updated_at, b.name AS branch_name
       FROM cln_practitioners pr
       LEFT JOIN cln_branches b ON b.id = pr.default_branch_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY pr.last_name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => this.mapPractitionerRow(ctx, term, r));
  }

  private mapPractitionerRow(
    ctx: SearchExecutionContext,
    term: string,
    r: Record<string, unknown>,
  ): SearchResultItem {
    const id = String(r.id);
    const name = `Dr. ${String(r.first_name || '')} ${String(r.last_name || '')}`.trim();
    const lic = String(r.license_number || '');
    const rank = computeRelevanceRank({
      queryText: term,
      primaryTitle: name,
      exactIdentifiers: [id, lic, String(r.email || '')],
      secondaryFields: [{ field: 'specialty', value: String(r.specialty || '') }],
      updatedAt: r.updated_at as string,
      hasOperatorMatch: Boolean(ctx.parsed.operators.doctor),
    });

    return {
      id,
      entityType: 'practitioner',
      category: 'staff',
      title: name,
      subtitle: String(r.specialty || 'Medical Practitioner'),
      code: lic,
      status: r.is_active ? 'Active' : 'Inactive',
      branchId: r.default_branch_id ? String(r.default_branch_id) : undefined,
      branchName: r.branch_name ? String(r.branch_name) : undefined,
      metadata: [
        { label: 'Specialty', value: String(r.specialty || 'General') },
        { label: 'License', value: lic || '—' },
      ],
      matchedFields: rank.matchedFields,
      score: rank.score,
      matchTier: rank.matchTier,
      href: `/clinic/doctors/doctor-details?id=${encodeURIComponent(id)}`,
      actions: filterAuthorizedActions(ctx, [
        { id: 'view_doctor', label: 'Doctor Profile', href: `/clinic/doctors/doctor-details?id=${encodeURIComponent(id)}`, intent: 'primary' },
        { id: 'doctor_schedule', label: 'Schedule', href: `/clinic/doctors/doctor-schedule`, requiredPermissions: ['clinic:practitioners:read'] },
      ]),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  private async searchBranches(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.branch);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['tenant_id = $1'];

    const upper = ctx.statuses.map((s) => s.toUpperCase());
    if (upper.includes('ACTIVE')) conditions.push('is_active = true');
    else if (upper.includes('INACTIVE')) conditions.push('is_active = false');

    appendBranchScopeCondition(conditions, params, ctx, 'id', ['name', 'code', 'city']);
    appendTextSearchCondition(conditions, params, ['name', 'code', 'city', 'location_type'], term, ctx.fuzzy, ctx.hasPgTrgm);

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, code, name, city, location_type, is_active, updated_at
       FROM cln_branches
       WHERE ${conditions.join(' AND ')}
       ORDER BY is_default DESC, name ASC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const id = String(r.id);
      const rawCode = String(r.code || '');
      const displayCode = rawCode.includes('_') ? formatHumanLabel(rawCode) : rawCode;
      const name = String(r.name || '');
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: name,
        exactIdentifiers: [id, rawCode],
        secondaryFields: [{ field: 'city', value: String(r.city || '') }],
        updatedAt: r.updated_at as string,
      });

      return {
        id,
        entityType: 'branch',
        category: 'administration',
        title: name,
        subtitle: `${formatHumanLabel(String(r.location_type || ''), 'Clinic')}${r.city ? ` • ${String(r.city)}` : ''}`,
        code: displayCode || undefined,
        status: r.is_active ? 'Active' : 'Inactive',
        branchId: id,
        branchName: name,
        metadata: displayCode ? [{ label: 'Code', value: displayCode }] : [],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/clinic/locations?q=${encodeURIComponent(name || rawCode)}`,
        actions: [{ id: 'open_branch', label: 'View Location', href: `/clinic/locations?q=${encodeURIComponent(name || rawCode)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    });
  }
}
