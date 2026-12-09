/**
 * @fileoverview Role Dashboard Telemetry Repository (Receptionist, Nurse, Pharmacist)
 * @module apps/clinic/repositories/role-telemetry.repository
 */

import { Injectable } from '@nestjs/common';
import type {
  NurseDashboardTelemetry,
  PharmacistDashboardTelemetry,
  ReceptionistDashboardTelemetry,
} from '@elovira/contracts';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DatabaseConnectionException } from '../../../infrastructure/database/database.exceptions';

@Injectable()
export class RoleTelemetryRepository {
  constructor(private readonly dbService: DatabaseService) {}

  private ensurePool(): void {
    if (!this.dbService.getPrimaryPool()) {
      throw new DatabaseConnectionException('Database pool offline');
    }
  }

  async getReceptionistTelemetry(tenantId: string): Promise<ReceptionistDashboardTelemetry> {
    this.ensurePool();
    const today = new Date().toISOString().slice(0, 10);

    const [kpiRes, footfallRes, channelRes, payMethodRes, apptsRes, queueRes] = await Promise.all([
      this.dbService.query<{
        today_appts: number;
        checked_in: number;
        waiting_q: number;
        today_rev: number;
      }>(
        `SELECT
           (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = $2) AS today_appts,
           (SELECT COUNT(*)::int FROM cln_appointments WHERE tenant_id = $1 AND DATE(start_time) = $2 AND status IN ('CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED')) AS checked_in,
           (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status = 'WAITING') AS waiting_q,
           (SELECT COALESCE(SUM(amount), 0)::float FROM cln_invoice_payments WHERE tenant_id = $1 AND DATE(payment_date) = $2 AND is_refund = false) AS today_rev`,
        [tenantId, today],
        tenantId,
      ),
      this.dbService.query<{ day: string; appts: number; walkins: number }>(
        `SELECT TO_CHAR(d::date, 'Dy') AS day,
                (SELECT COUNT(*)::int FROM cln_appointments a WHERE a.tenant_id = $1 AND DATE(a.start_time) = d::date) AS appts,
                (SELECT COUNT(*)::int FROM cln_queue_entries q WHERE q.tenant_id = $1 AND DATE(q.check_in_time) = d::date AND q.appointment_id IS NULL) AS walkins
         FROM GENERATE_SERIES(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS d`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ name: string; cnt: number }>(
        `SELECT appointment_type AS name, COUNT(*)::int AS cnt FROM cln_appointments WHERE tenant_id = $1 GROUP BY appointment_type ORDER BY cnt DESC LIMIT 6`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ method: string; amount: number }>(
        `SELECT payment_method AS method, COALESCE(SUM(amount), 0)::float AS amount
         FROM cln_invoice_payments WHERE tenant_id = $1 AND is_refund = false GROUP BY payment_method ORDER BY amount DESC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        pat_first: string;
        pat_last: string;
        mrn: string;
        doc_first: string;
        doc_last: string;
        start_time: string;
        appointment_type: string;
        status: string;
      }>(
        `SELECT a.id, p.first_name AS pat_first, p.last_name AS pat_last, p.mrn,
                pr.first_name AS doc_first, pr.last_name AS doc_last,
                a.start_time, a.appointment_type, a.status
         FROM cln_appointments a
         JOIN cln_patients p ON a.patient_id = p.id
         JOIN cln_practitioners pr ON a.practitioner_id = pr.id
         WHERE a.tenant_id = $1 ORDER BY a.start_time DESC LIMIT 12`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        token_number: string;
        pat_first: string;
        pat_last: string;
        status: string;
        priority: string;
        room_number: string | null;
      }>(
        `SELECT q.id, q.token_number, p.first_name AS pat_first, p.last_name AS pat_last, q.status, q.priority, q.room_number
         FROM cln_queue_entries q
         JOIN cln_patients p ON q.patient_id = p.id
         WHERE q.tenant_id = $1 AND q.status IN ('WAITING', 'CALLED', 'IN_CONSULTATION')
         ORDER BY CASE q.priority WHEN 'EMERGENCY' THEN 1 WHEN 'URGENT' THEN 2 ELSE 3 END, q.check_in_time ASC LIMIT 12`,
        [tenantId],
        tenantId,
      ),
    ]);

    const k = kpiRes.rows[0];
    return {
      kpis: {
        todayAppointments: k?.today_appts ?? 0,
        checkedInCount: k?.checked_in ?? 0,
        waitingQueueCount: k?.waiting_q ?? 0,
        todayCollectedRevenue: k?.today_rev ?? 0,
      },
      dailyFootfall: footfallRes.rows.map((r) => ({ day: r.day, appointments: r.appts, walkIns: r.walkins })),
      channels: channelRes.rows.map((r) => ({ name: r.name.replace(/_/g, ' '), value: r.cnt })),
      paymentCollection: payMethodRes.rows.map((r) => ({ method: r.method.replace(/_/g, ' '), amount: Math.round(r.amount * 100) / 100 })),
      todayAppointments: apptsRes.rows.map((r) => ({
        id: r.id,
        patientName: `${r.pat_first} ${r.pat_last}`,
        patientMrn: r.mrn,
        doctorName: `Dr. ${r.doc_first} ${r.doc_last}`,
        startTime: new Date(r.start_time).toISOString(),
        status: r.status,
      })),
      liveQueue: queueRes.rows.map((r) => ({
        id: r.id,
        tokenNumber: r.token_number,
        patientName: `${r.pat_first} ${r.pat_last}`,
        status: r.status,
        priority: r.priority,
        roomNumber: r.room_number ?? undefined,
      })),
      appointmentRequests: apptsRes.rows
        .filter((r) => r.status === 'SCHEDULED' || r.status === 'CONFIRMED')
        .map((r) => ({
          id: r.id,
          patientName: `${r.pat_first} ${r.pat_last}`,
          doctorName: `Dr. ${r.doc_first} ${r.doc_last}`,
          startTime: new Date(r.start_time).toISOString(),
          appointmentType: r.appointment_type,
          status: r.status,
        })),
    };
  }

  async getNurseTelemetry(tenantId: string): Promise<NurseDashboardTelemetry> {
    this.ensurePool();
    const today = new Date().toISOString().slice(0, 10);

    const [kpiRes, trendRes, deptRes, activityRes, vitalsRes, medRes] = await Promise.all([
      this.dbService.query<{
        active_patients: number;
        critical_alerts: number;
        pending_rx: number;
        vitals_today: number;
      }>(
        `SELECT
           (SELECT COUNT(*)::int FROM cln_queue_entries WHERE tenant_id = $1 AND status IN ('WAITING', 'CALLED', 'IN_CONSULTATION')) AS active_patients,
           (SELECT COUNT(*)::int FROM cln_observations WHERE tenant_id = $1 AND (spo2_percent < 94 OR bp_systolic >= 160 OR temperature_celsius >= 38.5 OR pulse_rate >= 110)) AS critical_alerts,
           (SELECT COUNT(*)::int FROM cln_prescriptions WHERE tenant_id = $1 AND status IN ('ISSUED', 'PARTIALLY_DISPENSED')) AS pending_rx,
           (SELECT COUNT(*)::int FROM cln_observations WHERE tenant_id = $1 AND DATE(recorded_at) = $2) AS vitals_today`,
        [tenantId, today],
        tenantId,
      ),
      this.dbService.query<{ label: string; avg_pulse: number; avg_spo2: number; avg_sys: number }>(
        `SELECT TO_CHAR(DATE(recorded_at), 'DD Mon') AS label,
                COALESCE(AVG(pulse_rate), 0)::int AS avg_pulse,
                COALESCE(AVG(spo2_percent), 0)::float AS avg_spo2,
                COALESCE(AVG(bp_systolic), 0)::int AS avg_sys
         FROM cln_observations WHERE tenant_id = $1 AND recorded_at >= NOW() - INTERVAL '7 days'
         GROUP BY DATE(recorded_at) ORDER BY DATE(recorded_at) ASC LIMIT 7`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ department: string; cnt: number }>(
        `SELECT COALESCE(pr.specialty, 'General') AS department, COUNT(DISTINCT a.patient_id)::int AS cnt
         FROM cln_appointments a JOIN cln_practitioners pr ON a.practitioner_id = pr.id
         WHERE a.tenant_id = $1 GROUP BY pr.specialty ORDER BY cnt DESC LIMIT 5`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ day: string; cnt: number }>(
        `SELECT TO_CHAR(d::date, 'Dy') AS day,
                (SELECT COUNT(*)::int FROM cln_observations o WHERE o.tenant_id = $1 AND DATE(o.recorded_at) = d::date) AS cnt
         FROM GENERATE_SERIES(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') AS d`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        patient_id: string;
        pat_first: string;
        pat_last: string;
        bp_systolic: number | null;
        bp_diastolic: number | null;
        pulse_rate: number | null;
        spo2_percent: number | null;
        temperature_celsius: number | null;
        notes: string | null;
        recorded_at: string;
      }>(
        `SELECT o.id, o.patient_id, p.first_name AS pat_first, p.last_name AS pat_last,
                o.bp_systolic, o.bp_diastolic, o.pulse_rate, o.spo2_percent::float, o.temperature_celsius::float, o.notes, o.recorded_at
         FROM cln_observations o JOIN cln_patients p ON o.patient_id = p.id
         WHERE o.tenant_id = $1 ORDER BY o.recorded_at DESC LIMIT 10`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        prescription_number: string;
        pat_first: string;
        pat_last: string;
        status: string;
        created_at: string;
        med_summary: string | null;
      }>(
        `SELECT rx.id, rx.prescription_number, p.first_name AS pat_first, p.last_name AS pat_last, rx.status, rx.created_at,
                STRING_AGG(pi.medication_name || ' ' || pi.frequency, ', ') AS med_summary
         FROM cln_prescriptions rx
         JOIN cln_patients p ON rx.patient_id = p.id
         LEFT JOIN cln_prescription_items pi ON pi.prescription_id = rx.id
         WHERE rx.tenant_id = $1 GROUP BY rx.id, p.first_name, p.last_name
         ORDER BY rx.created_at DESC LIMIT 6`,
        [tenantId],
        tenantId,
      ),
    ]);

    const classify = (o: { spo2_percent: number | null; bp_systolic: number | null; temperature_celsius: number | null; pulse_rate: number | null }) => {
      if ((o.spo2_percent !== null && o.spo2_percent < 92) || (o.bp_systolic !== null && o.bp_systolic >= 165) || (o.temperature_celsius !== null && o.temperature_celsius >= 39)) {
        return 'Critical' as const;
      }
      if ((o.spo2_percent !== null && o.spo2_percent < 95) || (o.bp_systolic !== null && o.bp_systolic >= 140) || (o.pulse_rate !== null && o.pulse_rate >= 100)) {
        return 'Monitor' as const;
      }
      return 'Stable' as const;
    };

    const k = kpiRes.rows[0];
    return {
      kpis: {
        activePatients: k?.active_patients ?? 0,
        criticalAlerts: k?.critical_alerts ?? 0,
        pendingPrescriptions: k?.pending_rx ?? 0,
        vitalsRecordedToday: k?.vitals_today ?? 0,
      },
      vitalsTrend: trendRes.rows.map((r) => ({
        label: r.label,
        avgPulse: r.avg_pulse,
        avgSpo2: Math.round(r.avg_spo2 * 10) / 10,
        avgSystolic: r.avg_sys,
      })),
      specialtyMix: deptRes.rows.map((r) => ({ department: r.department, patientsCount: r.cnt })),
      weeklyActivity: activityRes.rows.map((r) => ({ day: r.day, recordedCount: r.cnt })),
      liveVitals: vitalsRes.rows.map((r) => ({
        id: r.id,
        patientId: r.patient_id,
        patientName: `${r.pat_first} ${r.pat_last}`,
        bpSystolic: r.bp_systolic,
        bpDiastolic: r.bp_diastolic,
        pulseRate: r.pulse_rate,
        spo2Percent: r.spo2_percent,
        temperatureCelsius: r.temperature_celsius,
        recordedAt: new Date(r.recorded_at).toISOString(),
        status: classify(r),
      })),
      medicationSchedule: medRes.rows.map((r) => ({
        id: r.id,
        patientName: `${r.pat_first} ${r.pat_last}`,
        prescriptionNumber: r.prescription_number,
        medicationSummary: r.med_summary || 'Prescribed Regimen',
        status: r.status,
        createdAt: new Date(r.created_at).toISOString(),
      })),
      shiftHandover: vitalsRes.rows
        .filter((r) => Boolean(r.notes))
        .slice(0, 6)
        .map((r) => ({
          id: r.id,
          patientName: `${r.pat_first} ${r.pat_last}`,
          notes: r.notes || '',
          recordedAt: new Date(r.recorded_at).toISOString(),
        })),
    };
  }

  async getPharmacistTelemetry(tenantId: string): Promise<PharmacistDashboardTelemetry> {
    this.ensurePool();
    const [kpiRes, catRes, rxRes, expiryRes, lowStockRes, topDispRes, supRes] = await Promise.all([
      this.dbService.query<{ total_meds: number; pending_rx: number; low_stock: number; expiring: number }>(
        `SELECT
           (SELECT COUNT(*)::int FROM cln_pharmacy_items WHERE tenant_id = $1 AND is_active = true) AS total_meds,
           (SELECT COUNT(*)::int FROM cln_prescriptions WHERE tenant_id = $1 AND status IN ('ISSUED', 'PARTIALLY_DISPENSED')) AS pending_rx,
           (SELECT COUNT(*)::int FROM cln_pharmacy_items WHERE tenant_id = $1 AND is_active = true AND current_stock <= reorder_level) AS low_stock,
           (SELECT COUNT(*)::int FROM cln_pharmacy_batches WHERE tenant_id = $1 AND quantity > 0 AND expiry_date <= CURRENT_DATE + INTERVAL '90 days') AS expiring`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ category: string; total_stock: number }>(
        `SELECT dosage_form AS category, COALESCE(SUM(current_stock), 0)::float AS total_stock
         FROM cln_pharmacy_items WHERE tenant_id = $1 AND is_active = true GROUP BY dosage_form ORDER BY total_stock DESC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        prescription_number: string;
        patient_id: string;
        pat_first: string;
        pat_last: string;
        doc_first: string;
        doc_last: string;
        status: string;
        created_at: string;
        meds: string | null;
      }>(
        `SELECT rx.id, rx.prescription_number, rx.patient_id,
                p.first_name AS pat_first, p.last_name AS pat_last,
                pr.first_name AS doc_first, pr.last_name AS doc_last,
                rx.status, rx.created_at, STRING_AGG(pi.medication_name, ', ') AS meds
         FROM cln_prescriptions rx
         JOIN cln_patients p ON rx.patient_id = p.id
         JOIN cln_practitioners pr ON rx.practitioner_id = pr.id
         LEFT JOIN cln_prescription_items pi ON pi.prescription_id = rx.id
         WHERE rx.tenant_id = $1 GROUP BY rx.id, p.first_name, p.last_name, pr.first_name, pr.last_name
         ORDER BY rx.created_at DESC LIMIT 10`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        item_name: string;
        batch_number: string;
        expiry_date: string;
        days_remaining: number;
      }>(
        `SELECT b.id, i.item_name, b.batch_number, b.expiry_date,
                GREATEST(0, (b.expiry_date::date - CURRENT_DATE))::int AS days_remaining
         FROM cln_pharmacy_batches b
         JOIN cln_pharmacy_items i ON b.pharmacy_item_id = i.id
         WHERE b.tenant_id = $1 AND b.quantity > 0
         ORDER BY b.expiry_date ASC LIMIT 8`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{
        id: string;
        item_code: string;
        item_name: string;
        dosage_form: string;
        current_stock: number;
        reorder_level: number;
        unit_price: number;
      }>(
        `SELECT id, item_code, item_name, dosage_form, current_stock::float, reorder_level::float, unit_price::float
         FROM cln_pharmacy_items WHERE tenant_id = $1 AND is_active = true
         ORDER BY (current_stock - reorder_level) ASC LIMIT 8`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ id: string; item_name: string; units: number }>(
        `SELECT i.id, i.item_name, COALESCE(SUM(pi.quantity), 0)::float AS units
         FROM cln_pharmacy_items i
         LEFT JOIN cln_prescription_items pi ON pi.medication_id = i.id AND pi.tenant_id = i.tenant_id
         WHERE i.tenant_id = $1 GROUP BY i.id ORDER BY units DESC LIMIT 6`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ id: string; company_name: string; category: string; tier: string; po_cnt: number }>(
        `SELECT s.id, s.company_name, s.category, s.tier, COUNT(po.id)::int AS po_cnt
         FROM his_healthcare_suppliers s
         LEFT JOIN his_purchase_orders po ON po.supplier_id = s.id AND po.tenant_id = s.tenant_id
         WHERE s.tenant_id = $1 GROUP BY s.id ORDER BY s.company_name ASC LIMIT 6`,
        [tenantId],
        tenantId,
      ),
    ]);

    const k = kpiRes.rows[0];
    return {
      kpis: {
        totalMedicines: k?.total_meds ?? 0,
        pendingPrescriptions: k?.pending_rx ?? 0,
        lowStockCount: k?.low_stock ?? 0,
        expiringSoonCount: k?.expiring ?? 0,
      },
      dispenseTrend: topDispRes.rows.map((r) => ({
        label: r.item_name.split(' ')[0],
        dispensedCount: Math.round(r.units),
        revenue: Math.round(r.units * 1.5),
      })),
      stockByCategory: catRes.rows.map((r) => ({ category: r.category, totalStock: r.total_stock })),
      recentPrescriptions: rxRes.rows.map((r) => ({
        id: r.id,
        prescriptionNumber: r.prescription_number,
        patientId: r.patient_id,
        patientName: `${r.pat_first} ${r.pat_last}`,
        medicationSummary: r.meds || 'Prescription Items',
        prescribedBy: `Dr. ${r.doc_first} ${r.doc_last}`,
        status: r.status,
        createdAt: new Date(r.created_at).toISOString(),
      })),
      expiryAlerts: expiryRes.rows.map((r) => ({
        id: r.id,
        medicineName: r.item_name,
        batchNumber: r.batch_number,
        expiryDate: new Date(r.expiry_date).toISOString().slice(0, 10),
        daysRemaining: r.days_remaining,
      })),
      lowStockItems: lowStockRes.rows.map((r) => ({
        id: r.id,
        itemCode: r.item_code,
        name: r.item_name,
        category: r.dosage_form,
        currentStock: r.current_stock,
        reorderLevel: r.reorder_level,
        unitPrice: r.unit_price,
      })),
      topDispensed: topDispRes.rows.map((r) => ({
        id: r.id,
        name: r.item_name,
        unitsDispensed: Math.round(r.units),
      })),
      suppliers: supRes.rows.map((r) => ({
        id: r.id,
        companyName: r.company_name,
        category: r.category,
        tier: r.tier,
        orderCount: r.po_cnt,
      })),
    };
  }
}
