/**
 * @fileoverview Scheduling & Queue Search Provider (Appointments, Queue Tokens)
 * @module modules/search/providers/search-scheduling.provider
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
  escapeLikePattern,
  filterAuthorizedActions,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
  resolveEntitySearchTerm,
  shouldExecuteEntity,
} from '../global-search-scoring.helper';

@Injectable()
export class SchedulingSearchProvider implements GlobalSearchProvider {
  readonly providerKey = 'scheduling';
  readonly categories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>> = ['appointments'];
  readonly entityTypes: ReadonlyArray<GlobalSearchEntityType> = ['appointment', 'queue_token'];

  constructor(private readonly dbService: DatabaseService) {}

  async search(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    if (ctx.isPatientOnly) return [];
    const tasks: Promise<SearchResultItem[]>[] = [];

    if (
      shouldExecuteEntity(ctx, 'appointments', 'appointment') &&
      hasSearchPermission(ctx, ['clinic:appointments:read', 'own:appointments:read', 'clinic:doctor-portal:read'])
    ) {
      tasks.push(this.searchAppointments(ctx));
    }
    if (shouldExecuteEntity(ctx, 'appointments', 'queue_token') && hasSearchPermission(ctx, ['clinic:queue:read'])) {
      tasks.push(this.searchQueueTokens(ctx));
    }

    if (tasks.length === 0) return [];
    return (await Promise.all(tasks)).flat();
  }

  private async searchAppointments(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.appointment || ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['a.tenant_id = $1'];

    appendBranchScopeCondition(conditions, params, ctx, 'a.branch_id', ['b.name', 'b.code']);
    appendStatusCondition(conditions, params, ctx, 'a.status');
    appendDateCondition(conditions, params, ctx, 'a.start_time');

    const hasAllAppts = hasSearchPermission(ctx, ['clinic:appointments:read']);
    if (ctx.practitionerId) {
      params.push(ctx.practitionerId);
      conditions.push(`a.practitioner_id = $${params.length}`);
    } else if (!hasAllAppts) {
      if (!ctx.linkedPractitionerId) return [];
      params.push(ctx.linkedPractitionerId);
      conditions.push(`a.practitioner_id = $${params.length}`);
    }

    if (ctx.parsed.operators.doctor) {
      params.push(`%${escapeLikePattern(ctx.parsed.operators.doctor)}%`);
      const dIdx = params.length;
      conditions.push(`(pr.first_name || ' ' || pr.last_name ILIKE $${dIdx} ESCAPE '\\' OR pr.specialty ILIKE $${dIdx} ESCAPE '\\')`);
    }

    appendTextSearchCondition(
      conditions,
      params,
      ["p.first_name || ' ' || p.last_name", 'a.appointment_number', 'p.mrn', "pr.first_name || ' ' || pr.last_name", 'a.reason', 'b.name'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT a.id, a.appointment_number, a.patient_id, a.branch_id, a.appointment_type,
              a.start_time, a.status, a.reason, a.updated_at,
              p.first_name AS p_first, p.last_name AS p_last, p.mrn,
              pr.first_name AS d_first, pr.last_name AS d_last, b.name AS branch_name
       FROM cln_appointments a
       LEFT JOIN cln_patients p ON p.id = a.patient_id
       LEFT JOIN cln_practitioners pr ON pr.id = a.practitioner_id
       LEFT JOIN cln_branches b ON b.id = a.branch_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.start_time DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    const useDoctorPortal = !hasAllAppts && hasSearchPermission(ctx, ['clinic:doctor-portal:read']);
    return res.rows.map((r) => this.mapAppointmentRow(ctx, term, useDoctorPortal, r));
  }

  private mapAppointmentRow(
    ctx: SearchExecutionContext,
    term: string,
    useDoctorPortal: boolean,
    r: Record<string, unknown>,
  ): SearchResultItem {
    const id = String(r.id);
    const apptNum = String(r.appointment_number || id);
    const patientName = `${String(r.p_first || '')} ${String(r.p_last || '')}`.trim() || 'Patient';
    const doctorName = `Dr. ${String(r.d_first || '')} ${String(r.d_last || '')}`.trim();
    const targetList = useDoctorPortal
      ? `/doctors-appointments?q=${encodeURIComponent(apptNum)}`
      : `/receptionist-appointments?q=${encodeURIComponent(apptNum)}`;
    const rank = computeRelevanceRank({
      queryText: term,
      primaryTitle: patientName,
      exactIdentifiers: [id, apptNum, String(r.mrn || '')],
      secondaryFields: [
        { field: 'doctor', value: doctorName },
        { field: 'reason', value: String(r.reason || '') },
        { field: 'branch', value: String(r.branch_name || '') },
      ],
      updatedAt: r.start_time as string,
      hasOperatorMatch: Boolean(ctx.parsed.operators.appointment),
    });

    return {
      id,
      entityType: 'appointment',
      category: 'appointments',
      title: `${patientName} — ${formatHumanLabel(String(r.appointment_type || ''), 'Consultation')}`,
      subtitle: `${doctorName} • ${formatShortDate(r.start_time as string)}`,
      code: apptNum,
      status: String(r.status || 'SCHEDULED'),
      branchId: r.branch_id ? String(r.branch_id) : undefined,
      branchName: r.branch_name ? String(r.branch_name) : undefined,
      metadata: [
        { label: 'Appointment', value: apptNum },
        { label: 'Doctor', value: doctorName },
        { label: 'Date', value: formatShortDate(r.start_time as string) },
        ...(r.branch_name ? [{ label: 'Branch', value: String(r.branch_name) }] : []),
      ],
      matchedFields: rank.matchedFields,
      score: rank.score,
      matchTier: rank.matchTier,
      href: targetList,
      actions: filterAuthorizedActions(ctx, [
        { id: 'open_appt', label: 'View Appointment', href: targetList, intent: 'primary' },
        { id: 'view_patient', label: 'View Patient', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, requiredPermissions: ['clinic:patients:read'] },
      ]),
      updatedAt: new Date(String(r.updated_at)).toISOString(),
    };
  }

  private async searchQueueTokens(ctx: SearchExecutionContext): Promise<SearchResultItem[]> {
    const term = resolveEntitySearchTerm(ctx, ctx.parsed.operators.patient);
    const params: unknown[] = [ctx.tenantId];
    const conditions = ['q.tenant_id = $1'];

    appendBranchScopeCondition(conditions, params, ctx, 'q.branch_id', ['b.name', 'b.code']);
    appendStatusCondition(conditions, params, ctx, 'q.status');
    appendDateCondition(conditions, params, ctx, 'q.check_in_time');
    appendTextSearchCondition(
      conditions,
      params,
      ['q.token_number', "p.first_name || ' ' || p.last_name", 'q.room_number', 'p.mrn'],
      term,
      ctx.fuzzy,
      ctx.hasPgTrgm,
    );

    params.push(ctx.limitPerEntity);
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT q.id, q.token_number, q.branch_id, q.status, q.priority, q.room_number, q.check_in_time,
              p.first_name, p.last_name, b.name AS branch_name
       FROM cln_queue_entries q
       LEFT JOIN cln_patients p ON p.id = q.patient_id
       LEFT JOIN cln_branches b ON b.id = q.branch_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY q.check_in_time DESC
       LIMIT $${params.length}`,
      params,
      ctx.tenantId,
    );

    return res.rows.map((r) => {
      const id = String(r.id);
      const token = String(r.token_number || id);
      const patientName = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Walk-in Patient';
      const rank = computeRelevanceRank({
        queryText: term,
        primaryTitle: `${token} • ${patientName}`,
        exactIdentifiers: [id, token],
        secondaryFields: [{ field: 'room', value: String(r.room_number || '') }],
        updatedAt: r.check_in_time as string,
      });

      return {
        id,
        entityType: 'queue_token',
        category: 'appointments',
        title: `${token} — ${patientName}`,
        subtitle: `Priority: ${formatHumanLabel(String(r.priority || ''), 'Normal')}${r.room_number ? ` • Room ${String(r.room_number)}` : ''}`,
        code: token,
        status: String(r.status || 'WAITING'),
        branchId: r.branch_id ? String(r.branch_id) : undefined,
        branchName: r.branch_name ? String(r.branch_name) : undefined,
        metadata: [
          { label: 'Token', value: token },
          { label: 'Check-In', value: formatShortDate(r.check_in_time as string) },
        ],
        matchedFields: rank.matchedFields,
        score: rank.score,
        matchTier: rank.matchTier,
        href: `/receptionist-queue-live?q=${encodeURIComponent(token)}`,
        actions: [{ id: 'open_queue', label: 'Open Queue', href: `/receptionist-queue-live?q=${encodeURIComponent(token)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.check_in_time)).toISOString(),
      };
    });
  }
}
