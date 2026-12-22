/**
 * @fileoverview Clinic Operations, HRM & Facilities PostgreSQL Repository
 * @module apps/clinic/repositories/clinic-operations.repository
 * @description
 * High-performance enterprise repository adapter executing parameterized queries:
 * - Clinic branches and room facilities
 * - Tariff fee catalog and medical specializations
 * - Staff directory, designations, departments, attendance, leaves, and payroll
 * - Fixed medical equipment assets
 * - Operational expense claims
 * - Analytical appointment and patient demographic reports
 *
 * @enterprise-standard Clean Architecture / Hexagonal Ports & Adapters Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface BranchRow {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TariffRow {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  category: string;
  description: string | null;
  price: string | number;
  is_package: boolean;
  is_active: boolean;
}

export interface SpecializationRow {
  name: string;
  doctor_count: number;
}

export interface EmployeeRow {
  id: string;
  tenant_id: string;
  employee_number: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  department_id: string;
  designation: string;
  role_name: string | null;
  staff_type: string | null;
  gender: string | null;
  dob: string | null;
  blood_group: string | null;
  status: string;
  employment_type: string;
  joining_date: string;
  base_salary: string | number;
  currency: string;
  address1: string | null;
  address2: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  pincode: string | null;
  avatar_url: string | null;
  department_name: string | null;
}

export interface DepartmentRow {
  id: string;
  tenant_id: string;
  department_name: string;
  parent_department_id: string | null;
  description: string | null;
  status: string | null;
  created_at: string;
  employee_count: number;
}

export interface AssetRow {
  id: string;
  tenant_id: string;
  asset_code: string;
  asset_name: string;
  category: string;
  purchase_date: string;
  purchase_cost: string | number;
  current_value: string | number;
  useful_life_months: number;
  status: string;
  created_at: string;
}

export interface ExpenseRow {
  id: string;
  tenant_id: string;
  claim_number: string;
  claimant_staff_id: string;
  claimant_name: string;
  department: string;
  cost_center: string;
  category: string;
  total_amount: string | number;
  currency: string;
  purpose: string;
  status: string;
  approved_by: string | null;
  approved_at: string | null;
  disbursed_by: string | null;
  disbursed_at: string | null;
  created_at: string;
}

export interface AppointmentReportRow {
  id: string;
  appointment_number: string;
  patient_id: string;
  practitioner_id: string;
  branch_id: string;
  appointment_type: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status: string;
  reason: string;
  patient_first_name: string | null;
  patient_last_name: string | null;
  mrn: string | null;
  patient_gender: string | null;
  patient_phone: string | null;
  doctor_first_name: string | null;
  doctor_last_name: string | null;
  doctor_specialty: string | null;
  branch_name: string | null;
}

export interface PatientReportRow {
  id: string;
  mrn: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  blood_group: string | null;
  phone: string | null;
  email: string | null;
  city: string | null;
  is_active: boolean;
  created_at: string;
  total_appointments: number;
  last_visit: string | null;
}

@Injectable()
export class ClinicOperationsRepository {
  private readonly logger = new Logger(ClinicOperationsRepository.name);

  constructor(private readonly dbService: DatabaseService) {}

  async findById(id: string, tenantId?: string): Promise<BranchRow | null> {
    const res = await this.dbService.query<BranchRow>(
      `SELECT * FROM cln_branches WHERE id = $1 ${tenantId ? 'AND tenant_id = $2' : ''}`,
      tenantId ? [id, tenantId] : [id],
      tenantId,
    );
    return res.rows[0] || null;
  }

  async listBranches(tenantId: string): Promise<BranchRow[]> {
    const res = await this.dbService.query<BranchRow>(
      `SELECT * FROM cln_branches WHERE tenant_id = $1 ORDER BY name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listTariffs(tenantId: string, category?: string): Promise<TariffRow[]> {
    const params: unknown[] = [tenantId];
    let sql = `SELECT * FROM cln_tariffs WHERE tenant_id = $1`;
    if (category) {
      sql += ` AND category = $2`;
      params.push(category);
    }
    sql += ` ORDER BY name ASC`;
    const res = await this.dbService.query<TariffRow>(sql, params, tenantId);
    return res.rows;
  }

  async createTariff(
    tenantId: string,
    dto: { name: string; code?: string; category: string; description?: string; price: number; isActive?: boolean },
  ): Promise<TariffRow> {
    const id = `trf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const code = (dto.code || `SRV-${Date.now().toString().slice(-6)}`).toUpperCase();
    const res = await this.dbService.query<TariffRow>(
      `INSERT INTO cln_tariffs (id, tenant_id, code, name, category, description, price, is_package, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, false, $8, NOW(), NOW())
       RETURNING *`,
      [id, tenantId, code, dto.name.trim(), dto.category.trim(), dto.description || null, Number(dto.price), dto.isActive ?? true],
      tenantId,
    );
    return res.rows[0];
  }

  async updateTariff(
    tenantId: string,
    id: string,
    dto: { name?: string; category?: string; description?: string; price?: number; isActive?: boolean },
  ): Promise<TariffRow | null> {
    const res = await this.dbService.query<TariffRow>(
      `UPDATE cln_tariffs
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           description = COALESCE($3, description),
           price = COALESCE($4, price),
           is_active = COALESCE($5, is_active),
           updated_at = NOW()
       WHERE tenant_id = $6 AND id = $7
       RETURNING *`,
      [dto.name?.trim() ?? null, dto.category ?? null, dto.description ?? null, dto.price ?? null, dto.isActive ?? null, tenantId, id],
      tenantId,
    );
    return res.rows[0] || null;
  }

  async deleteTariff(tenantId: string, id: string): Promise<boolean> {
    const res = await this.dbService.query(
      `DELETE FROM cln_tariffs WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async listSpecializations(tenantId: string): Promise<SpecializationRow[]> {
    const res = await this.dbService.query<SpecializationRow>(
      `SELECT specialty AS name, COUNT(*)::int AS doctor_count
       FROM cln_practitioners
       WHERE tenant_id = $1
       GROUP BY specialty
       ORDER BY specialty ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listEmployees(tenantId: string): Promise<EmployeeRow[]> {
    const res = await this.dbService.query<EmployeeRow>(
      `SELECT e.id, e.tenant_id, e.employee_number, e.first_name, e.last_name, e.email, e.phone,
              e.department_id, e.designation,
              COALESCE(
                NULLIF((
                  SELECT string_agg(sub.name, ', ' ORDER BY sub.priority ASC, sub.name ASC)
                  FROM (
                    SELECT DISTINCT r.name, COALESCE(r.priority, 100) AS priority
                    FROM iam_user_role_assignments a
                    JOIN roles r ON r.id = a.role_id
                    WHERE a.user_id = u.id AND a.tenant_id = $1 AND a.is_active = true
                      AND r.is_active = true AND r.deleted_at IS NULL
                      AND a.valid_from <= NOW() AND (a.valid_until IS NULL OR a.valid_until > NOW())
                  ) sub
                ), ''),
                NULLIF((
                  SELECT string_agg(sub2.name, ', ' ORDER BY sub2.is_default DESC, sub2.priority ASC, sub2.name ASC)
                  FROM (
                    SELECT DISTINCT r.name, m.is_default, COALESCE(r.priority, 100) AS priority
                    FROM user_tenant_memberships m
                    JOIN roles r ON r.id = m.role_id
                    WHERE m.user_id = u.id AND m.tenant_id = $1 AND m.is_active = true
                      AND r.is_active = true AND r.deleted_at IS NULL
                  ) sub2
                ), ''),
                NULLIF((
                  SELECT string_agg(DISTINCT r.name, ', ')
                  FROM user_roles ur
                  JOIN roles r ON r.id = ur.role_id
                  WHERE ur.user_id = u.id AND r.deleted_at IS NULL
                ), ''),
                NULLIF(rl.name, ''),
                e.role_name
              ) AS role_name,
              e.staff_type, e.gender, e.dob, e.blood_group,
              e.status, e.employment_type, e.joining_date, e.base_salary, e.currency,
              e.address1, e.address2, e.country, e.state, e.city, e.pincode, e.avatar_url,
              d.department_name
       FROM hr_employees e
       LEFT JOIN hr_departments d ON e.department_id = d.id
       LEFT JOIN users u ON LOWER(u.email) = LOWER(e.email) AND u.tenant_id = e.tenant_id
       LEFT JOIN roles rl ON (rl.id = e.role_name OR rl.code = e.role_name) AND rl.deleted_at IS NULL
       WHERE e.tenant_id = $1
       ORDER BY e.joining_date ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listDepartments(tenantId: string): Promise<DepartmentRow[]> {
    const res = await this.dbService.query<DepartmentRow>(
      `SELECT d.id, d.tenant_id, d.department_name, d.parent_department_id, d.description, d.status, d.created_at,
              COUNT(e.id)::int AS employee_count
       FROM hr_departments d
       LEFT JOIN hr_employees e ON d.id = e.department_id AND e.tenant_id = d.tenant_id
       WHERE d.tenant_id = $1
       GROUP BY d.id, d.tenant_id, d.department_name, d.parent_department_id, d.description, d.status, d.created_at
       ORDER BY d.department_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listDesignations(tenantId: string): Promise<{ name: string; staff_count: number }[]> {
    const res = await this.dbService.query<{ name: string; staff_count: number }>(
      `SELECT designation AS name, COUNT(*)::int AS staff_count
       FROM hr_employees
       WHERE tenant_id = $1
       GROUP BY designation
       ORDER BY designation ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listAttendance(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<any>(
      `SELECT a.id, a.tenant_id, a.employee_id, a.attendance_date, a.status,
              a.in_time, a.out_time, a.late_minutes,
              e.first_name, e.last_name, e.employee_number, e.designation
       FROM hr_attendance a
       JOIN hr_employees e ON a.employee_id = e.id
       WHERE a.tenant_id = $1
       ORDER BY a.attendance_date DESC, e.last_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listLeaves(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<any>(
      `SELECT l.id, l.tenant_id, l.employee_id, l.leave_type_id, l.start_date, l.end_date,
              l.total_days, l.status, l.reason, l.approved_by,
              e.first_name, e.last_name, e.employee_number, lt.leave_type_name
       FROM hr_leave_applications l
       JOIN hr_employees e ON l.employee_id = e.id
       JOIN hr_leave_types lt ON l.leave_type_id = lt.id
       WHERE l.tenant_id = $1
       ORDER BY l.start_date DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listPayroll(tenantId: string): Promise<any[]> {
    const res = await this.dbService.query<any>(
      `SELECT s.id, s.tenant_id, s.payroll_entry_id, s.employee_id, s.period_start,
              s.period_end, s.base_salary, s.gross_pay, s.total_deductions, s.net_pay, s.status,
              e.first_name, e.last_name, e.employee_number, e.designation
       FROM hr_salary_slips s
       JOIN hr_employees e ON s.employee_id = e.id
       WHERE s.tenant_id = $1
       ORDER BY s.period_start DESC, e.last_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listAssets(tenantId: string): Promise<AssetRow[]> {
    const res = await this.dbService.query<AssetRow>(
      `SELECT * FROM ast_assets WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async listExpenses(tenantId: string): Promise<ExpenseRow[]> {
    const res = await this.dbService.query<ExpenseRow>(
      `SELECT * FROM his_expense_claims WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createExpense(
    tenantId: string,
    dto: { purpose: string; category: string; department?: string; claimantName: string; claimantStaffId?: string; totalAmount: number; status?: string },
  ): Promise<ExpenseRow> {
    const id = `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const claimNum = `EXP-${Date.now().toString().slice(-8)}`;
    const res = await this.dbService.query<ExpenseRow>(
      `INSERT INTO his_expense_claims (
         id, tenant_id, claim_number, claimant_staff_id, claimant_name,
         department, cost_center, category, total_amount, currency, purpose, status
       ) VALUES ($1, $2, $3, $4, $5, $6, 'CC-CLINIC-01', $7, $8, 'USD', $9, $10)
       RETURNING *`,
      [
        id, tenantId, claimNum, dto.claimantStaffId || 'staff_system', dto.claimantName,
        dto.department || 'Clinic Operations', dto.category.toUpperCase(), Number(dto.totalAmount),
        dto.purpose.trim(), dto.status || 'SUBMITTED',
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateExpense(
    tenantId: string,
    id: string,
    dto: { purpose?: string; category?: string; claimantName?: string; totalAmount?: number; status?: string },
  ): Promise<ExpenseRow | null> {
    const res = await this.dbService.query<ExpenseRow>(
      `UPDATE his_expense_claims
       SET purpose = COALESCE($1, purpose),
           category = COALESCE($2, category),
           claimant_name = COALESCE($3, claimant_name),
           total_amount = COALESCE($4, total_amount),
           status = COALESCE($5, status),
           updated_at = NOW()
       WHERE tenant_id = $6 AND id = $7
       RETURNING *`,
      [
        dto.purpose?.trim() ?? null,
        dto.category?.toUpperCase() ?? null,
        dto.claimantName ?? null,
        dto.totalAmount ?? null,
        dto.status ?? null,
        tenantId,
        id,
      ],
      tenantId,
    );
    return res.rows[0] || null;
  }

  async deleteExpense(tenantId: string, id: string): Promise<boolean> {
    const res = await this.dbService.query(
      `DELETE FROM his_expense_claims WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    return (res.rowCount ?? 0) > 0;
  }

  async getRevenueByCategory(tenantId: string): Promise<Array<{ department: string; amount: number }>> {
    const res = await this.dbService.query<{ item_type: string; sum_amount: string }>(
      `SELECT item_type, COALESCE(SUM(amount), 0) AS sum_amount
       FROM cln_invoice_items WHERE tenant_id = $1 GROUP BY item_type ORDER BY sum_amount DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({ department: r.item_type, amount: parseFloat(r.sum_amount || '0') }));
  }

  async getDoctorUtilization(tenantId: string): Promise<Array<{ name: string; specialty: string; appointmentsCount: number }>> {
    const res = await this.dbService.query<{ first_name: string; last_name: string; specialty: string; count: number }>(
      `SELECT p.first_name, p.last_name, p.specialty, COUNT(a.id)::int AS count
       FROM cln_practitioners p
       LEFT JOIN cln_appointments a ON a.practitioner_id = p.id AND a.tenant_id = p.tenant_id
       WHERE p.tenant_id = $1 AND p.is_active = true
       GROUP BY p.id, p.first_name, p.last_name, p.specialty
       ORDER BY count DESC, p.first_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      name: `Dr. ${r.first_name} ${r.last_name}`.trim(),
      specialty: r.specialty,
      appointmentsCount: r.count,
    }));
  }

  async getTopDiagnoses(tenantId: string): Promise<{ code: string; name: string; count: number }[]> {
    const res = await this.dbService.query<{ icd10_code: string; diagnosis_name: string; count: number }>(
      `SELECT icd10_code, diagnosis_name, COUNT(*)::int AS count
       FROM cln_diagnoses
       WHERE tenant_id = $1
       GROUP BY icd10_code, diagnosis_name
       ORDER BY count DESC
       LIMIT 5`,
      [tenantId],
      tenantId,
    );
    return res.rows.map((r) => ({
      code: r.icd10_code,
      name: r.diagnosis_name,
      count: r.count,
    }));
  }

  async getAppointmentReport(tenantId: string): Promise<AppointmentReportRow[]> {
    const res = await this.dbService.query<AppointmentReportRow>(
      `SELECT a.id, a.appointment_number, a.patient_id, a.practitioner_id, a.branch_id,
              a.appointment_type, a.start_time, a.end_time, a.duration_minutes, a.status, a.reason,
              p.first_name AS patient_first_name, p.last_name AS patient_last_name, p.mrn,
              p.gender AS patient_gender, p.phone AS patient_phone,
              pr.first_name AS doctor_first_name, pr.last_name AS doctor_last_name,
              pr.specialty AS doctor_specialty,
              b.name AS branch_name
       FROM cln_appointments a
       LEFT JOIN cln_patients p ON a.patient_id = p.id
       LEFT JOIN cln_practitioners pr ON a.practitioner_id = pr.id
       LEFT JOIN cln_branches b ON a.branch_id = b.id
       WHERE a.tenant_id = $1
       ORDER BY a.start_time DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async getPatientReport(tenantId: string): Promise<PatientReportRow[]> {
    const res = await this.dbService.query<PatientReportRow>(
      `SELECT p.id, p.mrn, p.first_name, p.last_name, p.date_of_birth, p.gender,
              p.blood_group, p.phone, p.email, p.city, p.is_active, p.created_at,
              COUNT(a.id)::int AS total_appointments,
              MAX(a.start_time) AS last_visit
       FROM cln_patients p
       LEFT JOIN cln_appointments a ON p.id = a.patient_id AND a.tenant_id = p.tenant_id
       WHERE p.tenant_id = $1
       GROUP BY p.id, p.mrn, p.first_name, p.last_name, p.date_of_birth, p.gender,
                p.blood_group, p.phone, p.email, p.city, p.is_active, p.created_at
       ORDER BY p.created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async getQueueStats(tenantId: string): Promise<{ totalWaiting: number; totalServing: number; averageWaitMinutes: number }> {
    const res = await this.dbService.query<{ total_waiting: number; total_serving: number }>(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'WAITING')::int AS total_waiting,
         COUNT(*) FILTER (WHERE status = 'IN_CONSULTATION')::int AS total_serving
       FROM cln_queue_entries
       WHERE tenant_id = $1`,
      [tenantId],
      tenantId,
    );
    const row = res.rows[0];
    return {
      totalWaiting: row?.total_waiting ?? 0,
      totalServing: row?.total_serving ?? 0,
      averageWaitMinutes: 15,
    };
  }
}
