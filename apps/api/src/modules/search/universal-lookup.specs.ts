/**
 * @fileoverview Declarative Exact-Match Indexed SQL Resolvers for Universal ID Lookup
 * @module modules/search/universal-lookup.specs
 */

import type { GlobalSearchEntityType, SearchResultItem } from '@elovira/contracts';
import type { DatabaseService } from '../../infrastructure/database/database.service';
import {
  filterAuthorizedActions,
  formatHumanLabel,
  formatShortDate,
  hasSearchPermission,
} from './global-search-scoring.helper';
import type { SearchExecutionContext } from './global-search.types';

export interface LookupResolverSpec {
  entityType: GlobalSearchEntityType;
  requiredPermissions: readonly string[];
  sensitiveAudit?: boolean;
  execute(db: DatabaseService, ctx: SearchExecutionContext, code: string): Promise<SearchResultItem | null>;
}

function branchWhereClause(ctx: SearchExecutionContext, params: unknown[], col: string, nullable = false): string {
  const parts: string[] = [];
  if (!ctx.isSuperAdmin && !ctx.allowedBranches.includes('*')) {
    if (ctx.allowedBranches.length === 0) return 'AND 1 = 0';
    params.push(ctx.allowedBranches);
    parts.push(nullable ? `(${col} IS NULL OR ${col} = ANY($${params.length}::text[]))` : `${col} = ANY($${params.length}::text[])`);
  }
  if (ctx.activeBranchId) {
    params.push(ctx.activeBranchId);
    parts.push(nullable ? `(${col} IS NULL OR ${col} = $${params.length})` : `${col} = $${params.length}`);
  }
  return parts.length > 0 ? `AND ${parts.join(' AND ')}` : '';
}

function fullName(first?: unknown, last?: unknown, fallback = 'Unknown'): string {
  return `${String(first || '')} ${String(last || '')}`.trim() || fallback;
}

export const UNIVERSAL_LOOKUP_SPECS: Readonly<Partial<Record<GlobalSearchEntityType, LookupResolverSpec>>> = {
  patient: {
    entityType: 'patient',
    requiredPermissions: ['clinic:patients:read', 'own:patients:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, mrn, first_name, last_name, gender, phone, is_active, updated_at,
                DATE_PART('year', AGE(date_of_birth))::int AS age
         FROM cln_patients
         WHERE tenant_id = $1 AND (LOWER(mrn) = LOWER($2) OR LOWER(id) = LOWER($2)) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const id = String(r.id);
      const mrn = String(r.mrn || id);
      return {
        id,
        entityType: 'patient',
        category: 'patients',
        title: fullName(r.first_name, r.last_name, mrn),
        subtitle: `Patient ID: ${mrn} • ${formatHumanLabel(String(r.gender || 'Unknown'))}`,
        code: mrn,
        status: r.is_active ? 'Active' : 'Inactive',
        metadata: [
          { label: 'Age', value: String(r.age ?? '—') },
          { label: 'Phone', value: String(r.phone || '—') },
          { label: 'Last Update', value: formatShortDate(r.updated_at as string) },
        ],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(id)}`,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_pat', label: 'Open Patient Profile', href: `/clinic/patients/patient-details?id=${encodeURIComponent(id)}`, intent: 'primary' },
          { id: 'book_appt', label: 'Book Appointment', href: `/receptionist-new-appointment?patientId=${encodeURIComponent(id)}`, requiredPermissions: ['clinic:appointments:write'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  appointment: {
    entityType: 'appointment',
    requiredPermissions: ['clinic:appointments:read', 'clinic:doctor-portal:read', 'own:appointments:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const params: unknown[] = [ctx.tenantId, code];
      const brClause = branchWhereClause(ctx, params, 'a.branch_id');
      let docClause = '';
      if (!hasSearchPermission(ctx, ['clinic:appointments:read'])) {
        if (!ctx.linkedPractitionerId) return null;
        params.push(ctx.linkedPractitionerId);
        docClause = `AND a.practitioner_id = $${params.length}`;
      }
      const res = await db.query<Record<string, unknown>>(
        `SELECT a.id, a.appointment_number, a.patient_id, a.branch_id, a.appointment_type, a.status, a.start_time, a.updated_at,
                p.first_name AS p_first, p.last_name AS p_last, pr.first_name AS d_first, pr.last_name AS d_last, b.name AS branch_name
         FROM cln_appointments a
         LEFT JOIN cln_patients p ON p.id = a.patient_id
         LEFT JOIN cln_practitioners pr ON pr.id = a.practitioner_id
         LEFT JOIN cln_branches b ON b.id = a.branch_id
         WHERE a.tenant_id = $1 AND LOWER(a.appointment_number) = LOWER($2) ${brClause} ${docClause} LIMIT 1`,
        params,
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const apptNum = String(r.appointment_number || r.id);
      const useDoctor = !hasSearchPermission(ctx, ['clinic:appointments:read']);
      const target = useDoctor ? `/doctors-appointments?q=${encodeURIComponent(apptNum)}` : `/receptionist-appointments?q=${encodeURIComponent(apptNum)}`;
      return {
        id: String(r.id),
        entityType: 'appointment',
        category: 'appointments',
        title: `${fullName(r.p_first, r.p_last, 'Patient')} — ${formatHumanLabel(String(r.appointment_type || 'Consultation'))}`,
        subtitle: `Dr. ${fullName(r.d_first, r.d_last, 'Physician')} • ${formatShortDate(r.start_time as string)}`,
        code: apptNum,
        status: formatHumanLabel(String(r.status || 'Scheduled')),
        branchId: r.branch_id ? String(r.branch_id) : undefined,
        branchName: r.branch_name ? String(r.branch_name) : undefined,
        metadata: r.branch_name ? [{ label: 'Branch', value: String(r.branch_name) }] : [],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: target,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_appt', label: 'Open Appointment', href: target, intent: 'primary' },
          { id: 'view_pat', label: 'View Patient', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, requiredPermissions: ['clinic:patients:read'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  encounter: {
    entityType: 'encounter',
    requiredPermissions: ['clinic:encounters:read', 'clinic:doctor-portal:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const params: unknown[] = [ctx.tenantId, code];
      const brClause = branchWhereClause(ctx, params, 'e.branch_id', true);
      const res = await db.query<Record<string, unknown>>(
        `SELECT e.id, e.encounter_number, e.patient_id, e.encounter_type, e.chief_complaint, e.status, e.start_time, e.updated_at,
                p.first_name, p.last_name, p.mrn
         FROM cln_encounters e LEFT JOIN cln_patients p ON p.id = e.patient_id
         WHERE e.tenant_id = $1 AND LOWER(e.encounter_number) = LOWER($2) ${brClause} LIMIT 1`,
        params,
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.encounter_number || r.id);
      return {
        id: String(r.id),
        entityType: 'encounter',
        category: 'clinical',
        title: `${fullName(r.first_name, r.last_name, 'Patient')} — ${String(r.chief_complaint || 'Clinical Encounter')}`,
        subtitle: `Encounter ${num} • ${formatHumanLabel(String(r.encounter_type || 'Consultation'))}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Active')),
        metadata: [{ label: 'MRN', value: String(r.mrn || '—') }, { label: 'Date', value: formatShortDate(r.start_time as string) }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`,
        actions: [{ id: 'open_enc', label: 'Open Patient Chart', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  invoice: {
    entityType: 'invoice',
    requiredPermissions: ['clinic:invoices:read', 'clinic:finance:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT i.id, i.invoice_number, i.patient_id, i.total_amount, i.balance_amount, i.status, i.due_date, i.updated_at,
                p.first_name, p.last_name, p.mrn
         FROM cln_invoices i LEFT JOIN cln_patients p ON p.id = i.patient_id
         WHERE i.tenant_id = $1 AND LOWER(i.invoice_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const id = String(r.id);
      const num = String(r.invoice_number || id);
      const total = Number(r.total_amount || 0);
      return {
        id,
        entityType: 'invoice',
        category: 'finance',
        title: `${fullName(r.first_name, r.last_name, 'Patient')} — ${num}`,
        subtitle: `Total: $${total.toFixed(2)} • Balance: $${Number(r.balance_amount || 0).toFixed(2)}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Unpaid')),
        metadata: [{ label: 'Due', value: formatShortDate(r.due_date as string) }, { label: 'MRN', value: String(r.mrn || '—') }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/invoices/invoice-details?id=${encodeURIComponent(id)}`,
        actions: filterAuthorizedActions(ctx, [
          { id: 'open_inv', label: 'Open Invoice', href: `/invoices/invoice-details?id=${encodeURIComponent(id)}`, intent: 'primary' },
          { id: 'open_pat', label: 'View Patient', href: `/clinic/patients/patient-details?id=${encodeURIComponent(String(r.patient_id))}`, requiredPermissions: ['clinic:patients:read'] },
        ]),
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  prescription: {
    entityType: 'prescription',
    requiredPermissions: ['clinic:prescriptions:read', 'clinic:doctor-portal:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const params: unknown[] = [ctx.tenantId, code];
      let docClause = '';
      if (!hasSearchPermission(ctx, ['clinic:prescriptions:read'])) {
        if (!ctx.linkedPractitionerId) return null;
        params.push(ctx.linkedPractitionerId);
        docClause = `AND rx.practitioner_id = $${params.length}`;
      }
      const res = await db.query<Record<string, unknown>>(
        `SELECT rx.id, rx.prescription_number, rx.patient_id, rx.status, rx.updated_at, p.first_name, p.last_name, p.mrn
         FROM cln_prescriptions rx LEFT JOIN cln_patients p ON p.id = rx.patient_id
         WHERE rx.tenant_id = $1 AND LOWER(rx.prescription_number) = LOWER($2) ${docClause} LIMIT 1`,
        params,
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.prescription_number || r.id);
      return {
        id: String(r.id),
        entityType: 'prescription',
        category: 'clinical',
        title: `${fullName(r.first_name, r.last_name, 'Patient')} — Prescription ${num}`,
        subtitle: `MRN: ${String(r.mrn || '—')}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Issued')),
        metadata: [{ label: 'Updated', value: formatShortDate(r.updated_at as string) }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/doctors-prescriptions?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_rx', label: 'Open Prescriptions', href: `/doctors-prescriptions?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  lab_order: {
    entityType: 'lab_order',
    requiredPermissions: ['clinic:lab:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT o.id, o.order_number, o.status, o.result_interpretation, o.updated_at, t.test_name, t.category, p.first_name, p.last_name, p.mrn
         FROM cln_lab_orders o JOIN cln_lab_tests t ON t.id = o.test_id LEFT JOIN cln_patients p ON p.id = o.patient_id
         WHERE o.tenant_id = $1 AND LOWER(o.order_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.order_number || r.id);
      return {
        id: String(r.id),
        entityType: 'lab_order',
        category: 'clinical',
        title: `${String(r.test_name)} — ${fullName(r.first_name, r.last_name, 'Patient')}`,
        subtitle: `${formatHumanLabel(String(r.category || 'Lab'))} • Order ${num}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Ordered')),
        metadata: [{ label: 'MRN', value: String(r.mrn || '—') }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/clinical/lab-reports?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_lab', label: 'View Lab Report', href: `/clinical/lab-reports?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },
};
