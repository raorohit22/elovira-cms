/**
 * @fileoverview Admin Dashboard Telemetry PostgreSQL Repository
 * @module apps/clinic/repositories/clinic-dashboard.repository
 * @description
 * Parameterized multi-tenant SQL aggregations feeding all 8 Admin Dashboard widgets
 * and KPI sparklines without static fallback arrays.
 */

import { Injectable } from '@nestjs/common';
import type {
  AdminDashboardTelemetry,
  DashboardAppointmentSeries,
  DashboardPeriod,
  DepartmentStatSummary,
  PopularDoctorSummary,
  RecentAppointmentSummary,
  RecentTransactionSummary,
  ScheduledDoctorSummary,
  TopPatientSummary,
  TreatmentIncomeSummary,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DatabaseConnectionException } from '../../../infrastructure/database/database.exceptions';

interface DailyCountRow {
  day: string;
  total: number;
  completed: number;
  cancelled: number;
}

interface DayMetricRow {
  day: string;
  val: number;
}

interface LeaveStatusRow {
  status: string;
  cnt: number;
}

interface ScheduleSummaryRow {
  id: string;
  first_name: string;
  last_name: string;
  specialty: string;
  is_active: boolean;
  slots_available: number;
}

@Injectable()
export class ClinicDashboardRepository {
  constructor(private readonly dbService: DatabaseService) {}

  private ensurePool(): void {
    if (!this.dbService.getPrimaryPool()) {
      throw new DatabaseConnectionException('Database pool offline');
    }
  }

  /** Computes 7-day trend percentage comparing last 7 days vs prior 7 days. */
  private computeTrendPercent(recent: number, prior: number): number {
    if (prior === 0) return recent > 0 ? 100 : 0;
    return Math.round(((recent - prior) / prior) * 100);
  }

  /** Fetches 7-day daily totals plus prior 7-day total for sparkline KPIs. */
  private async fetchSparklineMetric(
    tenantId: string,
    table: string,
    dateCol: string,
    valueExpr: string,
    extraWhere = '1=1',
  ): Promise<{ value: number; trendPercent: number; sparkline: number[] }> {
    const [totalRes, dailyRes, splitRes] = await Promise.all([
      this.dbService.query<{ total: number }>(
        `SELECT COALESCE(${valueExpr}, 0)::float AS total FROM ${table} WHERE tenant_id = $1 AND ${extraWhere}`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<DayMetricRow>(
        `SELECT TO_CHAR(DATE(${dateCol}), 'YYYY-MM-DD') AS day, COALESCE(${valueExpr}, 0)::float AS val
         FROM ${table}
         WHERE tenant_id = $1 AND ${extraWhere} AND ${dateCol} >= CURRENT_DATE - INTERVAL '6 days'
         GROUP BY DATE(${dateCol}) ORDER BY DATE(${dateCol}) ASC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ recent: number; prior: number }>(
        `SELECT
           COALESCE(${valueExpr} FILTER (WHERE ${dateCol} >= CURRENT_DATE - INTERVAL '6 days'), 0)::float AS recent,
           COALESCE(${valueExpr} FILTER (WHERE ${dateCol} >= CURRENT_DATE - INTERVAL '13 days' AND ${dateCol} < CURRENT_DATE - INTERVAL '6 days'), 0)::float AS prior
         FROM ${table} WHERE tenant_id = $1 AND ${extraWhere}`,
        [tenantId],
        tenantId,
      ),
    ]);
    const dayMap = new Map(dailyRes.rows.map((r) => [r.day, Number(r.val || 0)]));
    const sparkline = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
      return dayMap.get(d) ?? 0;
    });
    const split = splitRes.rows[0] || { recent: 0, prior: 0 };
    return {
      value: Math.round(Number(totalRes.rows[0]?.total || 0)),
      trendPercent: this.computeTrendPercent(Number(split.recent), Number(split.prior)),
      sparkline,
    };
  }

  private async fetchPeriodSeries(tenantId: string): Promise<Record<DashboardPeriod, DashboardAppointmentSeries>> {
    const [weeklyRes, monthlyRes, yearlyRes] = await Promise.all([
      this.dbService.query<DailyCountRow>(
        `SELECT TO_CHAR(start_time, 'Dy') AS day, COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
                COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled
         FROM cln_appointments WHERE tenant_id = $1 AND start_time >= NOW() - INTERVAL '7 days'
         GROUP BY TO_CHAR(start_time, 'Dy'), DATE(start_time) ORDER BY DATE(start_time) ASC LIMIT 7`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<DailyCountRow>(
        `SELECT TO_CHAR(start_time, 'Mon') AS day, COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
                COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled
         FROM cln_appointments WHERE tenant_id = $1 AND start_time >= DATE_TRUNC('year', NOW())
         GROUP BY TO_CHAR(start_time, 'Mon'), DATE_TRUNC('month', start_time) ORDER BY DATE_TRUNC('month', start_time) ASC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<DailyCountRow>(
        `SELECT TO_CHAR(start_time, 'YYYY') AS day, COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
                COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled
         FROM cln_appointments WHERE tenant_id = $1
         GROUP BY TO_CHAR(start_time, 'YYYY') ORDER BY day ASC LIMIT 5`,
        [tenantId],
        tenantId,
      ),
    ]);
    const mapRows = (rows: DailyCountRow[]): DashboardAppointmentSeries => ({
      categories: rows.map((r) => r.day),
      total: rows.map((r) => r.total),
      completed: rows.map((r) => r.completed),
      cancelled: rows.map((r) => r.cancelled),
    });
    return {
      Weekly: mapRows(weeklyRes.rows),
      Monthly: mapRows(monthlyRes.rows),
      Yearly: mapRows(yearlyRes.rows),
    };
  }

  private async fetchPopularDoctors(tenantId: string): Promise<PopularDoctorSummary[]> {
    const res = await this.dbService.query<{
      id: string;
      first_name: string;
      last_name: string;
      specialty: string;
      is_active: boolean;
      bookings: number;
    }>(
      `SELECT p.id, p.first_name, p.last_name, p.specialty, p.is_active, COUNT(a.id)::int AS bookings
       FROM cln_practitioners p
       LEFT JOIN cln_appointments a ON a.practitioner_id = p.id AND a.tenant_id = p.tenant_id
       WHERE p.tenant_id = $1 AND p.is_active = true
       GROUP BY p.id ORDER BY bookings DESC, p.last_name ASC LIMIT 6`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      id: r.id,
      name: `Dr. ${r.first_name} ${r.last_name}`,
      specialty: r.specialty,
      bookings: r.bookings,
      online: r.is_active,
    }));
  }

  private async fetchDepartmentsAndTreatments(
    tenantId: string,
  ): Promise<{ topDepartments: DepartmentStatSummary[]; incomeByTreatment: TreatmentIncomeSummary[] }> {
    const [deptRes, treatRes] = await Promise.all([
      this.dbService.query<{ specialty: string; cnt: number }>(
        `SELECT COALESCE(p.specialty, 'General') AS specialty, COUNT(a.id)::int AS cnt
         FROM cln_practitioners p
         LEFT JOIN cln_appointments a ON a.practitioner_id = p.id AND a.tenant_id = p.tenant_id
         WHERE p.tenant_id = $1 GROUP BY p.specialty ORDER BY cnt DESC LIMIT 5`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ name: string; cnt: number; revenue: number }>(
        `SELECT COALESCE(description, item_type) AS name, COUNT(*)::int AS cnt, COALESCE(SUM(amount), 0)::float AS revenue
         FROM cln_invoice_items WHERE tenant_id = $1
         GROUP BY COALESCE(description, item_type) ORDER BY revenue DESC LIMIT 5`,
        [tenantId],
        tenantId,
      ),
    ]);
    const totalDept = deptRes.rows.reduce((sum, r) => sum + r.cnt, 0) || 1;
    return {
      topDepartments: deptRes.rows.map((r) => ({
        specialty: r.specialty,
        count: r.cnt,
        percent: Math.round((r.cnt / totalDept) * 100),
      })),
      incomeByTreatment: treatRes.rows.map((r) => ({
        name: r.name,
        appointments: r.cnt,
        revenue: Math.round(r.revenue * 100) / 100,
      })),
    };
  }

  private async fetchRosterScheduleAndPatients(tenantId: string): Promise<{
    doctorsSchedule: AdminDashboardTelemetry['doctorsSchedule'];
    topPatients: TopPatientSummary[];
    allAppointments: RecentAppointmentSummary[];
    recentTransactions: RecentTransactionSummary[];
  }> {
    const [schedRes, leaveRes, patRes, apptRes, payRes] = await Promise.all([
      this.dbService.query<ScheduleSummaryRow>(
        `SELECT p.id, p.first_name, p.last_name, p.specialty, p.is_active,
                COUNT(s.id) FILTER (WHERE s.is_available = true)::int AS slots_available
         FROM cln_practitioners p
         LEFT JOIN cln_practitioner_schedules s ON s.practitioner_id = p.id AND s.tenant_id = p.tenant_id
         WHERE p.tenant_id = $1 GROUP BY p.id ORDER BY p.last_name ASC LIMIT 8`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<LeaveStatusRow>(
        `SELECT UPPER(status) AS status, COUNT(*)::int AS cnt FROM hr_leave_applications WHERE tenant_id = $1 GROUP BY UPPER(status)`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ id: string; first_name: string; last_name: string; paid: number; appts: number }>(
        `SELECT p.id, p.first_name, p.last_name,
                COALESCE(SUM(i.paid_amount), 0)::float AS paid,
                COUNT(DISTINCT a.id)::int AS appts
         FROM cln_patients p
         LEFT JOIN cln_invoices i ON i.patient_id = p.id AND i.tenant_id = p.tenant_id
         LEFT JOIN cln_appointments a ON a.patient_id = p.id AND a.tenant_id = p.tenant_id
         WHERE p.tenant_id = $1 AND p.is_active = true
         GROUP BY p.id ORDER BY paid DESC, appts DESC LIMIT 5`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        doc_first: string;
        doc_last: string;
        specialty: string;
        pat_first: string;
        pat_last: string;
        phone: string;
        start_time: string;
        appointment_type: string;
        status: string;
      }>(
        `SELECT a.id, pr.first_name AS doc_first, pr.last_name AS doc_last, pr.specialty,
                p.first_name AS pat_first, p.last_name AS pat_last, p.phone,
                a.start_time, a.appointment_type, a.status
         FROM cln_appointments a
         JOIN cln_patients p ON a.patient_id = p.id
         JOIN cln_practitioners pr ON a.practitioner_id = pr.id
         WHERE a.tenant_id = $1 ORDER BY a.start_time DESC LIMIT 10`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        payment_number: string;
        payment_method: string;
        amount: number;
        is_refund: boolean;
        payment_date: string;
        notes: string | null;
      }>(
        `SELECT id, payment_number, payment_method, amount::float, is_refund, payment_date, notes
         FROM cln_invoice_payments WHERE tenant_id = $1 ORDER BY payment_date DESC LIMIT 8`,
        [tenantId],
        tenantId,
      ),
    ]);

    const doctors: ScheduledDoctorSummary[] = schedRes.rows.map((r) => ({
      id: r.id,
      name: `Dr. ${r.first_name} ${r.last_name}`,
      specialty: r.specialty,
      isAvailable: r.is_active && r.slots_available >= 0,
    }));
    const leaveCount = leaveRes.rows.find((r) => r.status === 'APPROVED')?.cnt ?? 0;

    return {
      doctorsSchedule: {
        availableCount: schedRes.rows.filter((d) => d.is_active).length,
        unavailableCount: schedRes.rows.filter((d) => !d.is_active).length,
        leaveCount,
        doctors: doctors.slice(0, 5),
      },
      topPatients: patRes.rows.map((r) => ({
        id: r.id,
        name: `${r.first_name} ${r.last_name}`,
        totalPaid: Math.round(r.paid * 100) / 100,
        appointmentsCount: r.appts,
      })),
      allAppointments: apptRes.rows.map((r) => ({
        id: r.id,
        doctorName: `Dr. ${r.doc_first} ${r.doc_last}`,
        doctorSpecialty: r.specialty,
        patientName: `${r.pat_first} ${r.pat_last}`,
        patientPhone: r.phone,
        startTime: new Date(r.start_time).toISOString(),
        appointmentType: r.appointment_type,
        status: r.status,
      })),
      recentTransactions: payRes.rows.map((r) => ({
        id: r.id,
        title: r.notes || 'Clinical Invoice Payment',
        reference: r.payment_number,
        method: r.payment_method,
        amount: Math.round(r.amount * 100) / 100,
        type: r.is_refund ? 'expense' : 'income',
        occurredAt: new Date(r.payment_date).toISOString(),
      })),
    };
  }

  async getAdminTelemetry(tenantId: string): Promise<AdminDashboardTelemetry> {
    this.ensurePool();
    const today = new Date().toISOString().slice(0, 10);
    const [doctors, patients, appointments, revenue, coreCounts, series, popularDoctors, deptsAndTreat, roster] =
      await Promise.all([
        this.fetchSparklineMetric(tenantId, 'cln_practitioners', 'created_at', 'COUNT(*)', 'is_active = true'),
        this.fetchSparklineMetric(tenantId, 'cln_patients', 'created_at', 'COUNT(*)', 'is_active = true'),
        this.fetchSparklineMetric(tenantId, 'cln_appointments', 'start_time', 'COUNT(*)'),
        this.fetchSparklineMetric(tenantId, 'cln_invoice_payments', 'payment_date', 'SUM(amount)', 'is_refund = false'),
        this.dbService.query<{
          today_appts: number;
          waiting_q: number;
          active_enc: number;
          completed_enc: number;
          today_rev: number;
          outstanding_inv: number;
          pending_labs: number;
          pending_followups: number;
        }>(
          `SELECT
             (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = $2) AS today_appts,
             (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status = 'WAITING') AS waiting_q,
             (SELECT COUNT(*)::int FROM cln_encounters WHERE tenant_id = $1 AND status = 'IN_PROGRESS') AS active_enc,
             (SELECT COUNT(*)::int FROM cln_encounters WHERE tenant_id = $1 AND status = 'FINALIZED' AND DATE(start_time) = $2) AS completed_enc,
             (SELECT COALESCE(SUM(amount), 0)::float FROM cln_invoice_payments WHERE tenant_id = $1 AND DATE(payment_date) = $2 AND is_refund = false) AS today_rev,
             (SELECT COALESCE(SUM(balance_amount), 0)::float FROM cln_invoices WHERE tenant_id = $1 AND status IN ('UNPAID', 'PARTIALLY_PAID')) AS outstanding_inv,
             (SELECT COUNT(*)::int FROM cln_lab_orders WHERE tenant_id = $1 AND status IN ('ORDERED', 'SPECIMEN_COLLECTED', 'PROCESSING')) AS pending_labs,
             (SELECT COUNT(*)::int FROM cln_followups WHERE tenant_id = $1 AND status = 'PENDING') AS pending_followups`,
          [tenantId, today],
          tenantId,
        ),
        this.fetchPeriodSeries(tenantId),
        this.fetchPopularDoctors(tenantId),
        this.fetchDepartmentsAndTreatments(tenantId),
        this.fetchRosterScheduleAndPatients(tenantId),
      ]);

    const c = coreCounts.rows[0];
    return {
      todayAppointmentsCount: c?.today_appts ?? 0,
      waitingPatientsCount: c?.waiting_q ?? 0,
      activeConsultationsCount: c?.active_enc ?? 0,
      completedConsultationsCount: c?.completed_enc ?? 0,
      todayRevenueAmount: c?.today_rev ?? 0,
      outstandingInvoicesAmount: c?.outstanding_inv ?? 0,
      pendingLabOrdersCount: c?.pending_labs ?? 0,
      pendingFollowupsCount: c?.pending_followups ?? 0,
      timestamp: new Date().toISOString(),
      kpis: { doctors, patients, appointments, revenue },
      appointmentSeries: series,
      popularDoctors,
      ...deptsAndTreat,
      ...roster,
    };
  }
}
