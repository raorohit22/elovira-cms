/**
 * @fileoverview Parameterized PostgreSQL Queries for Workforce, Financial, Administration & Reports Sections
 * @module apps/clinic/repositories/unified-dashboard-ops.helper
 */

import type {
  AdminDashboardTelemetry,
  UnifiedFinancialSection,
  UnifiedWorkforceSection,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import type { DashboardQueryScope } from './unified-dashboard-clinical.helper';

export function parseDashboardDateRange(fromRaw?: string, toRaw?: string): { fromIso: string; toIso: string } {
  const now = new Date();
  const defaultFrom = new Date(now);
  defaultFrom.setDate(defaultFrom.getDate() - 30);

  const parsedTo = toRaw ? new Date(toRaw) : now;
  const to = Number.isNaN(parsedTo.getTime()) ? now : parsedTo;
  if (toRaw && /^\d{4}-\d{2}-\d{2}$/.test(toRaw.trim())) {
    to.setUTCHours(23, 59, 59, 999);
  }

  const parsedFrom = fromRaw ? new Date(fromRaw) : defaultFrom;
  const from = Number.isNaN(parsedFrom.getTime()) ? defaultFrom : parsedFrom;
  if (fromRaw && /^\d{4}-\d{2}-\d{2}$/.test(fromRaw.trim())) {
    from.setUTCHours(0, 0, 0, 0);
  }

  return from <= to
    ? { fromIso: from.toISOString(), toIso: to.toISOString() }
    : { fromIso: to.toISOString(), toIso: from.toISOString() };
}

export async function fetchWorkforceSection(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<UnifiedWorkforceSection> {
  const { tenantId, departmentId } = scope;
  const [countsRes, deptRes] = await Promise.all([
    db.query<{
      total_staff: number;
      active_doctors: number;
      active_nurses: number;
      active_receptionists: number;
      on_leave: number;
      pending_leaves: number;
      att_present: number;
      att_late: number;
      att_absent: number;
      avail_docs: number;
      unavail_docs: number;
    }>(
      `SELECT
         (SELECT COUNT(*)::int FROM hr_employees WHERE tenant_id = $1 AND status = 'ACTIVE' AND ($2::text IS NULL OR department_id = $2)) AS total_staff,
         (SELECT COUNT(*)::int FROM cln_practitioners WHERE tenant_id = $1 AND is_active = true) AS active_doctors,
         (SELECT COUNT(*)::int FROM hr_employees WHERE tenant_id = $1 AND status = 'ACTIVE' AND LOWER(COALESCE(role_name, designation, '')) LIKE '%nurse%' AND ($2::text IS NULL OR department_id = $2)) AS active_nurses,
         (SELECT COUNT(*)::int FROM hr_employees WHERE tenant_id = $1 AND status = 'ACTIVE' AND LOWER(COALESCE(role_name, designation, '')) LIKE '%reception%' AND ($2::text IS NULL OR department_id = $2)) AS active_receptionists,
         (SELECT COUNT(*)::int FROM hr_leave_applications WHERE tenant_id = $1 AND UPPER(status) = 'APPROVED' AND CURRENT_DATE BETWEEN start_date AND end_date) AS on_leave,
         (SELECT COUNT(*)::int FROM hr_leave_applications WHERE tenant_id = $1 AND UPPER(status) = 'PENDING') AS pending_leaves,
         (SELECT COUNT(*)::int FROM hr_attendance WHERE tenant_id = $1 AND attendance_date = CURRENT_DATE AND UPPER(status) = 'PRESENT') AS att_present,
         (SELECT COUNT(*)::int FROM hr_attendance WHERE tenant_id = $1 AND attendance_date = CURRENT_DATE AND (UPPER(status) = 'LATE' OR late_minutes > 0)) AS att_late,
         (SELECT COUNT(*)::int FROM hr_attendance WHERE tenant_id = $1 AND attendance_date = CURRENT_DATE AND UPPER(status) = 'ABSENT') AS att_absent,
         (SELECT COUNT(DISTINCT practitioner_id)::int FROM cln_practitioner_schedules WHERE tenant_id = $1 AND is_available = true) AS avail_docs,
         (SELECT COUNT(*)::int FROM cln_practitioners WHERE tenant_id = $1 AND is_active = false) AS unavail_docs`,
      [tenantId, departmentId],
      tenantId,
    ),
    db.query<{ department_id: string; department_name: string; staff_count: number }>(
      `SELECT d.id AS department_id, d.department_name, COUNT(e.id)::int AS staff_count
       FROM hr_departments d
       LEFT JOIN hr_employees e ON e.department_id = d.id AND e.tenant_id = d.tenant_id AND e.status = 'ACTIVE'
       WHERE d.tenant_id = $1 AND ($2::text IS NULL OR d.id = $2)
       GROUP BY d.id, d.department_name
       ORDER BY staff_count DESC, d.department_name ASC LIMIT 8`,
      [tenantId, departmentId],
      tenantId,
    ),
  ]);
  const r = countsRes.rows[0];
  return {
    totalStaff: r?.total_staff ?? 0,
    activeDoctors: r?.active_doctors ?? 0,
    activeNurses: r?.active_nurses ?? 0,
    activeReceptionists: r?.active_receptionists ?? 0,
    onLeaveCount: r?.on_leave ?? 0,
    pendingLeaveRequests: r?.pending_leaves ?? 0,
    attendancePresentToday: r?.att_present ?? 0,
    attendanceLateToday: r?.att_late ?? 0,
    attendanceAbsentToday: r?.att_absent ?? 0,
    availableDoctorsCount: r?.avail_docs ?? 0,
    unavailableDoctorsCount: r?.unavail_docs ?? 0,
    departmentHeadcount: deptRes.rows.map((d) => ({
      departmentId: d.department_id,
      departmentName: d.department_name,
      staffCount: d.staff_count,
    })),
  };
}

export async function fetchFinancialSection(
  db: DatabaseService,
  scope: DashboardQueryScope,
): Promise<UnifiedFinancialSection> {
  const { tenantId, fromIso, toIso, branchId } = scope;
  const [summaryRes, methodsRes, servicesRes, txRes] = await Promise.all([
    db.query<{
      gross_rev: string;
      refunds_total: string;
      unpaid_cnt: number;
      unpaid_amt: string;
      paid_cnt: number;
      expenses_total: string;
    }>(
      `SELECT
         (SELECT COALESCE(SUM(CASE WHEN pay.is_refund = false THEN pay.amount ELSE 0 END), 0)
          FROM cln_invoice_payments pay LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
          WHERE pay.tenant_id = $1 AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR enc.branch_id = $4)) AS gross_rev,
         (SELECT COALESCE(SUM(CASE WHEN pay.is_refund = true THEN pay.amount ELSE 0 END), 0)
          FROM cln_invoice_payments pay LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
          WHERE pay.tenant_id = $1 AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR enc.branch_id = $4)) AS refunds_total,
         (SELECT COUNT(*)::int FROM cln_invoices inv LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
          WHERE inv.tenant_id = $1 AND inv.status IN ('UNPAID', 'PARTIALLY_PAID') AND ($4::text IS NULL OR enc.branch_id = $4)) AS unpaid_cnt,
         (SELECT COALESCE(SUM(inv.balance_amount), 0) FROM cln_invoices inv LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
          WHERE inv.tenant_id = $1 AND inv.status IN ('UNPAID', 'PARTIALLY_PAID') AND ($4::text IS NULL OR enc.branch_id = $4)) AS unpaid_amt,
         (SELECT COUNT(*)::int FROM cln_invoices inv LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
          WHERE inv.tenant_id = $1 AND inv.status = 'PAID' AND inv.created_at BETWEEN $2::timestamptz AND $3::timestamptz AND ($4::text IS NULL OR enc.branch_id = $4)) AS paid_cnt,
         (SELECT COALESCE(SUM(total_amount), 0) FROM his_expense_claims
          WHERE tenant_id = $1 AND UPPER(status) <> 'REJECTED' AND created_at BETWEEN $2::timestamptz AND $3::timestamptz) AS expenses_total`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ method: string; amount: string; count: number }>(
      `SELECT pay.payment_method AS method, COALESCE(SUM(pay.amount), 0) AS amount, COUNT(*)::int AS count
       FROM cln_invoice_payments pay
       LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id
       LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
       WHERE pay.tenant_id = $1 AND pay.is_refund = false AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR enc.branch_id = $4)
       GROUP BY pay.payment_method ORDER BY amount DESC`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ name: string; count: number; revenue: string }>(
      `SELECT ii.description AS name, COUNT(*)::int AS count, COALESCE(SUM(ii.amount), 0) AS revenue
       FROM cln_invoice_items ii
       JOIN cln_invoices inv ON ii.invoice_id = inv.id
       LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
       WHERE ii.tenant_id = $1 AND ii.created_at BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR enc.branch_id = $4)
       GROUP BY ii.description ORDER BY revenue DESC LIMIT 6`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
    db.query<{ id: string; title: string; reference: string; amount: string; is_refund: boolean; method: string; created_at: string }>(
      `SELECT pay.id, COALESCE(inv.invoice_number, pay.payment_number) AS title, pay.payment_number AS reference,
              pay.amount, pay.is_refund, pay.payment_method AS method, pay.payment_date AS created_at
       FROM cln_invoice_payments pay
       LEFT JOIN cln_invoices inv ON pay.invoice_id = inv.id
       LEFT JOIN cln_encounters enc ON inv.encounter_id = enc.id
       WHERE pay.tenant_id = $1 AND pay.payment_date BETWEEN $2::timestamptz AND $3::timestamptz
         AND ($4::text IS NULL OR enc.branch_id = $4)
       ORDER BY pay.payment_date DESC LIMIT 8`,
      [tenantId, fromIso, toIso, branchId],
      tenantId,
    ),
  ]);
  const s = summaryRes.rows[0];
  const gross = parseFloat(s?.gross_rev || '0');
  const refunds = parseFloat(s?.refunds_total || '0');
  const recentTransactions: AdminDashboardTelemetry['recentTransactions'] = txRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    reference: r.reference,
    amount: Math.round(parseFloat(r.amount || '0') * 100) / 100,
    type: r.is_refund ? 'expense' : 'income',
    method: r.method,
    occurredAt: new Date(r.created_at).toISOString(),
  }));
  return {
    grossRevenue: Math.round(gross * 100) / 100,
    refundsTotal: Math.round(refunds * 100) / 100,
    netRevenue: Math.round((gross - refunds) * 100) / 100,
    unpaidInvoicesCount: s?.unpaid_cnt ?? 0,
    unpaidInvoicesAmount: Math.round(parseFloat(s?.unpaid_amt || '0') * 100) / 100,
    paidInvoicesCount: s?.paid_cnt ?? 0,
    totalExpenses: Math.round(parseFloat(s?.expenses_total || '0') * 100) / 100,
    paymentMethods: methodsRes.rows.map((m) => ({ method: m.method, amount: Math.round(parseFloat(m.amount || '0') * 100) / 100, count: m.count })),
    incomeByService: servicesRes.rows.map((sv) => ({ name: sv.name, count: sv.count, revenue: Math.round(parseFloat(sv.revenue || '0') * 100) / 100 })),
    recentTransactions,
  };
}
