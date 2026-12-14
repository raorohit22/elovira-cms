/**
 * @fileoverview Parameterized PostgreSQL Queries for Diagnostics & Patient Sections
 * @module apps/clinic/repositories/unified-dashboard-diag-patients.helper
 */

import type { UnifiedDiagnosticsSection, UnifiedPatientsSection } from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { DashboardQueryScope } from './unified-dashboard-clinical.helper';

export async function fetchDiagnosticsSection(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<UnifiedDiagnosticsSection> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const [countsRes, recentLabRes, modalityRes] = await Promise.all([
    db.query<{
      pending_lab: number;
      collected: number;
      processing: number;
      completed_today: number;
      unverified: number;
      critical_lab: number;
      rad_total: number;
      rad_pending: number;
      rad_completed: number;
    }>(
      `SELECT
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.status = 'ORDERED' AND ($4::text IS NULL OR e.branch_id = $4)) AS pending_lab,
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.status = 'SPECIMEN_COLLECTED' AND ($4::text IS NULL OR e.branch_id = $4)) AS collected,
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.status = 'PROCESSING' AND ($4::text IS NULL OR e.branch_id = $4)) AS processing,
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.status IN ('RESULT_ENTERED', 'VERIFIED') AND DATE(lo.updated_at) = CURRENT_DATE AND ($4::text IS NULL OR e.branch_id = $4)) AS completed_today,
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.status = 'RESULT_ENTERED' AND ($4::text IS NULL OR e.branch_id = $4)) AS unverified,
         (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters e ON lo.encounter_id = e.id WHERE lo.tenant_id = $1 AND lo.result_interpretation = 'CRITICAL' AND lo.created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR e.branch_id = $4)) AS critical_lab,
         (SELECT COUNT(*)::int FROM his_radiology_orders WHERE tenant_id = $1 AND created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS rad_total,
         (SELECT COUNT(*)::int FROM his_radiology_orders WHERE tenant_id = $1 AND status IN ('ORDERED', 'SCHEDULED', 'IN_PROGRESS') AND ($4::text IS NULL OR branch_id = $4)) AS rad_pending,
         (SELECT COUNT(*)::int FROM his_radiology_orders WHERE tenant_id = $1 AND status IN ('COMPLETED', 'REPORTED', 'VERIFIED') AND created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS rad_completed`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ id: string; order_number: string; first_name: string; last_name: string; test_name: string; status: string; result_interpretation: string | null; created_at: string }>(
      `SELECT lo.id, lo.order_number, p.first_name, p.last_name, lt.test_name, lo.status, lo.result_interpretation, lo.created_at
       FROM cln_lab_orders lo
       JOIN cln_patients p ON lo.patient_id = p.id
       JOIN cln_lab_tests lt ON lo.test_id = lt.id
       LEFT JOIN cln_encounters e ON lo.encounter_id = e.id
       WHERE lo.tenant_id = $1 AND ($2::text IS NULL OR e.branch_id = $2)
       ORDER BY lo.created_at DESC LIMIT 8`,
      [tenantId, branchId],
      tenantId,
    ),
    db.query<{ modality: string; count: number }>(
      `SELECT modality, COUNT(*)::int AS count
       FROM his_radiology_orders
       WHERE tenant_id = $1 AND ($2::text IS NULL OR branch_id = $2)
       GROUP BY modality ORDER BY count DESC LIMIT 6`,
      [tenantId, branchId],
      tenantId,
    ),
  ]);
  const c = countsRes.rows[0];
  return {
    pendingLabOrders: c?.pending_lab ?? 0,
    collectedSpecimens: c?.collected ?? 0,
    processingLabOrders: c?.processing ?? 0,
    completedLabToday: c?.completed_today ?? 0,
    unverifiedReportsCount: c?.unverified ?? 0,
    criticalLabResults: c?.critical_lab ?? 0,
    totalRadiologyOrders: c?.rad_total ?? 0,
    pendingRadiologyOrders: c?.rad_pending ?? 0,
    completedRadiologyOrders: c?.rad_completed ?? 0,
    recentLabOrders: recentLabRes.rows.map((r) => ({
      id: r.id,
      orderNumber: r.order_number,
      patientName: `${r.first_name} ${r.last_name}`.trim(),
      testName: r.test_name,
      status: r.status,
      interpretation: r.result_interpretation,
      orderedAt: new Date(r.created_at).toISOString(),
    })),
    radiologyByModality: modalityRes.rows,
  };
}

export async function fetchPatientsSection(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<Omit<UnifiedPatientsSection, 'topPatients'>> {
  const { tenantId, fromIso, toIso } = scope;
  const [countsRes, genderRes, ageRes] = await Promise.all([
    db.query<{ total: number; active: number; new_reg: number; pending_consents: number }>(
      `SELECT
         (SELECT COUNT(*)::int FROM cln_patients WHERE tenant_id = $1) AS total,
         (SELECT COUNT(*)::int FROM cln_patients WHERE tenant_id = $1 AND is_active = true) AS active,
         (SELECT COUNT(*)::int FROM cln_patients WHERE tenant_id = $1 AND created_at BETWEEN $2::timestamptz AND $3::timestamptz) AS new_reg,
         (SELECT COUNT(*)::int FROM cln_patient_consents WHERE tenant_id = $1 AND granted = false) AS pending_consents`,
      [tenantId, fromIso, toIso],
      tenantId,
    ),
    db.query<{ gender: string; count: number }>(
      `SELECT gender, COUNT(*)::int AS count FROM cln_patients WHERE tenant_id = $1 AND is_active = true GROUP BY gender ORDER BY count DESC`,
      [tenantId],
      tenantId,
    ),
    db.query<{ bucket: string; count: number }>(
      `SELECT
         CASE
           WHEN DATE_PART('year', AGE(date_of_birth)) < 18 THEN '0-17'
           WHEN DATE_PART('year', AGE(date_of_birth)) BETWEEN 18 AND 35 THEN '18-35'
           WHEN DATE_PART('year', AGE(date_of_birth)) BETWEEN 36 AND 60 THEN '36-60'
           ELSE '60+'
         END AS bucket,
         COUNT(*)::int AS count
       FROM cln_patients WHERE tenant_id = $1 AND is_active = true
       GROUP BY bucket ORDER BY bucket ASC`,
      [tenantId],
      tenantId,
    ),
  ]);
  const c = countsRes.rows[0];
  return {
    totalPatients: c?.total ?? 0,
    activePatients: c?.active ?? 0,
    newRegistrations: c?.new_reg ?? 0,
    pendingConsents: c?.pending_consents ?? 0,
    genderBreakdown: genderRes.rows,
    ageBuckets: ageRes.rows,
  };
}
