/**
 * @fileoverview Parameterized PostgreSQL Queries for Executive, Clinical, Front-Desk, Diagnostics & Patient Sections
 * @module apps/clinic/repositories/unified-dashboard-clinical.helper
 */

import type {
  UnifiedClinicalSection,
  UnifiedExecutiveSection,
  UnifiedFrontDeskSection,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface DashboardQueryScope {
  tenantId: string;
  fromIso: string;
  toIso: string;
  branchId: string | null;
  departmentId: string | null;
}

export async function fetchExecutiveCounts(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<Omit<UnifiedExecutiveSection, 'adminTelemetry'>> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const res = await db.query<{
    doctors_count: number;
    patients_count: number;
    new_patients: number;
    appts_range: number;
    today_appts: number;
    completed_appts: number;
    pending_appts: number;
    cancelled_appts: number;
    noshow_appts: number;
    active_staff: number;
    rev_collected: string;
    refunds_amt: string;
    outstanding_amt: string;
    pending_lab: number;
    waiting_queue: number;
  }>(
    `SELECT
       (SELECT COUNT(*)::int FROM cln_practitioners WHERE tenant_id = $1 AND is_active = true AND ($4::text IS NULL OR default_branch_id = $4)) AS doctors_count,
       (SELECT COUNT(*)::int FROM cln_patients WHERE tenant_id = $1 AND is_active = true) AS patients_count,
       (SELECT COUNT(*)::int FROM cln_patients WHERE tenant_id = $1 AND is_active = true AND created_at BETWEEN $2::timestamptz AND $3::timestamptz) AS new_patients,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS appts_range,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = CURRENT_DATE AND ($4::text IS NULL OR branch_id = $4)) AS today_appts,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status = 'COMPLETED' AND ($4::text IS NULL OR branch_id = $4)) AS completed_appts,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status IN ('SCHEDULED', 'CONFIRMED', 'RESCHEDULED') AND ($4::text IS NULL OR branch_id = $4)) AS pending_appts,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status = 'CANCELLED' AND ($4::text IS NULL OR branch_id = $4)) AS cancelled_appts,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status = 'NO_SHOW' AND ($4::text IS NULL OR branch_id = $4)) AS noshow_appts,
       (SELECT COUNT(*)::int FROM hr_employees WHERE tenant_id = $1 AND status = 'ACTIVE') AS active_staff,
       (SELECT COALESCE(SUM(CASE WHEN pay.is_refund = false THEN pay.amount ELSE 0 END), 0)
        FROM cln_invoice_payments pay
        LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id
        LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
        WHERE pay.tenant_id = $1 AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz
          AND ($4::text IS NULL OR enc.branch_id = $4)) AS rev_collected,
       (SELECT COALESCE(SUM(CASE WHEN pay.is_refund = true THEN pay.amount ELSE 0 END), 0)
        FROM cln_invoice_payments pay
        LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id
        LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
        WHERE pay.tenant_id = $1 AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz
          AND ($4::text IS NULL OR enc.branch_id = $4)) AS refunds_amt,
       (SELECT COALESCE(SUM(inv.balance_amount), 0)
        FROM cln_invoices inv
        LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
        WHERE inv.tenant_id = $1 AND inv.status IN ('UNPAID', 'PARTIALLY_PAID')
          AND ($4::text IS NULL OR enc.branch_id = $4)) AS outstanding_amt,
       (SELECT COUNT(*)::int FROM cln_lab_orders lo LEFT JOIN cln_encounters enc ON lo.encounter_id = enc.id
        WHERE lo.tenant_id = $1 AND lo.status IN ('ORDERED', 'SPECIMEN_COLLECTED', 'PROCESSING')
          AND ($4::text IS NULL OR enc.branch_id = $4)) AS pending_lab,
       (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status IN ('WAITING', 'CALLED') AND ($4::text IS NULL OR branch_id = $4)) AS waiting_queue`,
    [tenantId, fromIso, toIso, branchId],
    tenantId,
  );
  const r = res.rows[0];
  const rev = parseFloat(r?.rev_collected || '0');
  const ref = parseFloat(r?.refunds_amt || '0');
  return {
    doctorsCount: r?.doctors_count ?? 0,
    patientsCount: r?.patients_count ?? 0,
    newPatientsInRange: r?.new_patients ?? 0,
    appointmentsInRange: r?.appts_range ?? 0,
    todayAppointments: r?.today_appts ?? 0,
    completedAppointments: r?.completed_appts ?? 0,
    pendingAppointments: r?.pending_appts ?? 0,
    cancelledAppointments: r?.cancelled_appts ?? 0,
    noShowAppointments: r?.noshow_appts ?? 0,
    activeStaffCount: r?.active_staff ?? 0,
    revenueCollected: Math.round(rev * 100) / 100,
    refundsAmount: Math.round(ref * 100) / 100,
    outstandingAmount: Math.round(parseFloat(r?.outstanding_amt || '0') * 100) / 100,
    netRevenue: Math.round((rev - ref) * 100) / 100,
    pendingLabOrders: r?.pending_lab ?? 0,
    waitingQueueCount: r?.waiting_queue ?? 0,
  };
}

export async function fetchClinicalMetrics(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<Omit<UnifiedClinicalSection, 'nurseTelemetry' | 'doctorPortalAvailable'>> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const [countsRes, deptRes] = await Promise.all([
    db.query<{
      active_enc: number;
      final_enc: number;
      vitals_cnt: number;
      critical_cnt: number;
      pending_assess: number;
      pending_followups: number;
      tele_cnt: number;
    }>(
      `SELECT
         (SELECT COUNT(*)::int FROM cln_encounters WHERE tenant_id = $1 AND status = 'IN_PROGRESS' AND ($4::text IS NULL OR branch_id = $4)) AS active_enc,
         (SELECT COUNT(*)::int FROM cln_encounters WHERE tenant_id = $1 AND status = 'FINALIZED' AND created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS final_enc,
         (SELECT COUNT(*)::int FROM cln_observations o LEFT JOIN cln_encounters e ON o.encounter_id = e.id WHERE o.tenant_id = $1 AND o.recorded_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR e.branch_id = $4)) AS vitals_cnt,
         (SELECT COUNT(*)::int FROM cln_observations o LEFT JOIN cln_encounters e ON o.encounter_id = e.id WHERE o.tenant_id = $1 AND o.recorded_at BETWEEN $2::timestamptz AND $3::timestamptz AND (o.spo2_percent < 94 OR o.bp_systolic >= 160 OR o.temperature_celsius >= 38.5 OR o.pulse_rate >= 110) AND ($4::text IS NULL OR e.branch_id = $4)) AS critical_cnt,
         (SELECT COUNT(*)::int FROM his_clinical_assessments WHERE tenant_id = $1 AND is_locked = false AND ($4::text IS NULL OR branch_id = $4)) AS pending_assess,
         (SELECT COUNT(*)::int FROM cln_followups WHERE tenant_id = $1 AND status IN ('PENDING', 'SCHEDULED')) AS pending_followups,
         (SELECT COUNT(*)::int FROM cln_teleconsultations tc JOIN cln_appointments a ON tc.appointment_id = a.id WHERE tc.tenant_id = $1 AND tc.created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR a.branch_id = $4)) AS tele_cnt`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ specialty: string; count: number }>(
      `SELECT p.specialty, COUNT(a.id)::int AS count
       FROM cln_appointments a
       JOIN cln_practitioners p ON a.practitioner_id = p.id
       WHERE a.tenant_id = $1 AND a.start_time BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR a.branch_id = $4)
       GROUP BY p.specialty ORDER BY count DESC LIMIT 6`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
  ]);
  const c = countsRes.rows[0];
  return {
    activeEncounters: c?.active_enc ?? 0,
    finalizedEncounters: c?.final_enc ?? 0,
    vitalsRecordedInRange: c?.vitals_cnt ?? 0,
    criticalVitalsAlerts: c?.critical_cnt ?? 0,
    pendingAssessments: c?.pending_assess ?? 0,
    pendingFollowups: c?.pending_followups ?? 0,
    telehealthSessions: c?.tele_cnt ?? 0,
    departmentVolume: deptRes.rows,
  };
}

export async function fetchFrontDeskMetrics(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<Omit<UnifiedFrontDeskSection, 'receptionistTelemetry'>> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const res = await db.query<{
    today_appts: number;
    checked_in: number;
    waiting_q: number;
    called_q: number;
    no_show: number;
    cancelled: number;
    walkin_q: number;
    avg_wait: number;
    collected: string;
  }>(
    `SELECT
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = CURRENT_DATE AND ($4::text IS NULL OR branch_id = $4)) AS today_appts,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status IN ('CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED') AND ($4::text IS NULL OR branch_id = $4)) AS checked_in,
       (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status = 'WAITING' AND ($4::text IS NULL OR branch_id = $4)) AS waiting_q,
       (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status = 'CALLED' AND ($4::text IS NULL OR branch_id = $4)) AS called_q,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status = 'NO_SHOW' AND ($4::text IS NULL OR branch_id = $4)) AS no_show,
       (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND start_time BETWEEN $2::timestamptz AND $3::timestamptz AND status = 'CANCELLED' AND ($4::text IS NULL OR branch_id = $4)) AS cancelled,
       (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND appointment_id IS NULL AND check_in_time BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS walkin_q,
       (SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (called_time - check_in_time)) / 60), 0)::float FROM cln_queue_entries WHERE tenant_id = $1 AND called_time IS NOT NULL AND check_in_time BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR branch_id = $4)) AS avg_wait,
       (SELECT COALESCE(SUM(pay.amount), 0) FROM cln_invoice_payments pay LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id WHERE pay.tenant_id = $1 AND pay.is_refund = false AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR enc.branch_id = $4)) AS collected`,
    [tenantId, fromIso, toIso, branchId],
    tenantId,
  );
  const r = res.rows[0];
  return {
    todayAppointments: r?.today_appts ?? 0,
    checkedInCount: r?.checked_in ?? 0,
    waitingQueueCount: r?.waiting_q ?? 0,
    calledQueueCount: r?.called_q ?? 0,
    noShowCount: r?.no_show ?? 0,
    cancelledCount: r?.cancelled ?? 0,
    walkinQueueCount: r?.walkin_q ?? 0,
    avgWaitMinutes: Math.round((r?.avg_wait ?? 0) * 10) / 10,
    collectedInRange: Math.round(parseFloat(r?.collected || '0') * 100) / 100,
  };
}
