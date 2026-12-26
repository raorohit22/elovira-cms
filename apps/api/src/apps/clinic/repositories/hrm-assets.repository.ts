/**
 * @fileoverview Clinic HRM, Payroll, Holidays & Fixed Assets PostgreSQL Repository
 * @module apps/clinic/repositories/hrm-assets.repository
 */

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../../infrastructure/database/database.service';

function hrmSlugUpper(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
}

export interface StaffDto {
  name: string;
  email: string;
  phone?: string;
  role?: string;
  designation?: string;
  departmentId?: string;
  staffType?: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
  dateOfJoining?: string;
  salary?: number;
  status?: string;
  address1?: string;
  address2?: string;
  country?: string;
  state?: string;
  city?: string;
  pincode?: string;
  avatar?: string;
}

export interface AssetDto {
  assetName: string;
  assetCode?: string;
  category?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  purchaseDate?: string;
  purchaseFrom?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  supplier?: string;
  condition?: string;
  warranty?: string;
  warrantyEnd?: string;
  amount: number;
  status?: string;
  description?: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = (fullName || 'Clinic Staff').trim().split(/\s+/);
  return { firstName: parts[0] || 'Clinic', lastName: parts.slice(1).join(' ') || 'Staff' };
}

@Injectable()
export class HrmAssetsRepository {
  constructor(private readonly dbService: DatabaseService) {}

  async createStaff(tenantId: string, dto: StaffDto) {
    const id = `emp_${crypto.randomBytes(8).toString('hex')}`;
    const empNo = `EMP-${Date.now().toString().slice(-6)}`;
    const { firstName, lastName } = splitName(dto.name);
    const depId = await this.resolveDepartmentId(tenantId, dto.departmentId);
    const resolvedRole = await this.resolveRoleDisplayName(tenantId, dto.role || 'Staff');

    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_employees (
         id, tenant_id, employee_number, first_name, last_name, email, phone,
         department_id, designation, role_name, staff_type, gender, dob, blood_group,
         joining_date, base_salary, status, address1, address2, country, state, city, pincode, avatar_url
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       RETURNING *`,
      [
        id, tenantId, empNo, firstName, lastName, dto.email.trim(), dto.phone || null,
        depId, dto.designation || 'Staff Nurse', resolvedRole, dto.staffType || 'Permanent',
        dto.gender || null, dto.dob || null, dto.bloodGroup || null,
        dto.dateOfJoining || new Date().toISOString().slice(0, 10), Number(dto.salary || 0),
        (dto.status || 'ACTIVE').toUpperCase(), dto.address1 || null, dto.address2 || null,
        dto.country || null, dto.state || null, dto.city || null, dto.pincode || null, dto.avatar || null,
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateStaff(tenantId: string, id: string, dto: Partial<StaffDto>) {
    const names = dto.name ? splitName(dto.name) : null;
    const resolvedRole = dto.role ? await this.resolveRoleDisplayName(tenantId, dto.role) : null;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_employees
       SET first_name = COALESCE($1, first_name), last_name = COALESCE($2, last_name),
           email = COALESCE($3, email), phone = COALESCE($4, phone),
           designation = COALESCE($5, designation), role_name = COALESCE($6, role_name),
           staff_type = COALESCE($7, staff_type), base_salary = COALESCE($8, base_salary),
           status = COALESCE($9, status), blood_group = COALESCE($10, blood_group),
           country = COALESCE($11, country), city = COALESCE($12, city),
           address1 = COALESCE($13, address1), updated_at = NOW()
       WHERE tenant_id = $14 AND id = $15 RETURNING *`,
      [
        names?.firstName ?? null, names?.lastName ?? null, dto.email ?? null, dto.phone ?? null,
        dto.designation ?? null, resolvedRole, dto.staffType ?? null, dto.salary ?? null,
        dto.status?.toUpperCase() ?? null, dto.bloodGroup ?? null, dto.country ?? null,
        dto.city ?? null, dto.address1 ?? null, tenantId, id,
      ],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Employee '${id}' not found`);
    return res.rows[0];
  }

  async deleteStaff(tenantId: string, id: string) {
    const res = await this.dbService.query(`DELETE FROM hr_employees WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    if ((res.rowCount ?? 0) === 0) throw new NotFoundException(`Employee '${id}' not found`);
    return { deleted: true, id };
  }

  async createDepartment(tenantId: string, dto: { code?: string; name: string; description?: string; status?: string }) {
    const name = dto.name.trim();
    const code = hrmSlugUpper(dto.code || name);
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM hr_departments WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(department_name) = LOWER($3)) LIMIT 1`,
      [tenantId, code, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Department '${name}' already exists`);

    const id = `dep_${crypto.randomBytes(6).toString('hex')}`;
    const status = dto.status || 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_departments (id, tenant_id, code, department_name, description, status, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, tenantId, code, name, dto.description || null, status, status === 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateDepartment(tenantId: string, id: string, dto: { code?: string; name?: string; description?: string; status?: string }) {
    const code = dto.code ? hrmSlugUpper(dto.code) : null;
    const isActive = dto.status ? dto.status === 'Active' : null;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_departments
       SET code = COALESCE($1, code), department_name = COALESCE($2, department_name), description = COALESCE($3, description),
           status = COALESCE($4, status), is_active = COALESCE($5, is_active), updated_at = NOW()
       WHERE tenant_id = $6 AND id = $7 RETURNING *`,
      [code, dto.name?.trim() ?? null, dto.description ?? null, dto.status ?? null, isActive, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Department '${id}' not found`);
    return res.rows[0];
  }

  async deleteDepartment(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ department_name: string }>(
      `SELECT department_name FROM hr_departments WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Department '${id}' not found`);
    const deps = await this.dbService.query<{ cnt: string }>(
      `SELECT ((SELECT COUNT(*) FROM hr_employees WHERE tenant_id = $1 AND department_id = $2)
             + (SELECT COUNT(*) FROM hr_designations WHERE tenant_id = $1 AND (department_id = $2 OR LOWER(department) = LOWER($3))))::text AS cnt`,
      [tenantId, id, cur.rows[0].department_name],
      tenantId,
    );
    if (Number(deps.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Department '${cur.rows[0].department_name}' is assigned to staff or designations. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM hr_departments WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listDesignations(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM hr_designations WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createDesignation(tenantId: string, dto: { code?: string; name: string; department: string; departmentId?: string; type?: string; description?: string; status?: string }) {
    const name = dto.name.trim();
    const code = hrmSlugUpper(dto.code || name);
    const dup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM hr_designations WHERE tenant_id = $1 AND (UPPER(code) = $2 OR LOWER(name) = LOWER($3)) LIMIT 1`,
      [tenantId, code, name],
      tenantId,
    );
    if (dup.rows[0]) throw new ConflictException(`Designation '${name}' already exists`);

    const depLookup = await this.dbService.query<{ id: string }>(
      `SELECT id FROM hr_departments WHERE tenant_id = $1 AND LOWER(department_name) = LOWER($2) LIMIT 1`,
      [tenantId, dto.department.trim()],
      tenantId,
    );
    const id = `des_${crypto.randomBytes(6).toString('hex')}`;
    const status = dto.status || 'Active';
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_designations (id, tenant_id, code, name, department_id, department, staff_type, description, status, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [id, tenantId, code, name, dto.departmentId || depLookup.rows[0]?.id || null, dto.department.trim(), dto.type || 'Staff', dto.description || '', status, status === 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateDesignation(tenantId: string, id: string, dto: { code?: string; name?: string; department?: string; departmentId?: string; type?: string; description?: string; status?: string }) {
    const code = dto.code ? hrmSlugUpper(dto.code) : null;
    const isActive = dto.status ? dto.status === 'Active' : null;
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_designations
       SET code = COALESCE($1, code), name = COALESCE($2, name), department_id = COALESCE($3, department_id),
           department = COALESCE($4, department), staff_type = COALESCE($5, staff_type),
           description = COALESCE($6, description), status = COALESCE($7, status), is_active = COALESCE($8, is_active), updated_at = NOW()
       WHERE tenant_id = $9 AND id = $10 RETURNING *`,
      [code, dto.name?.trim() ?? null, dto.departmentId ?? null, dto.department?.trim() ?? null, dto.type ?? null, dto.description ?? null, dto.status ?? null, isActive, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Designation '${id}' not found`);
    return res.rows[0];
  }

  async deleteDesignation(tenantId: string, id: string) {
    const cur = await this.dbService.query<{ name: string }>(
      `SELECT name FROM hr_designations WHERE tenant_id = $1 AND id = $2`,
      [tenantId, id],
      tenantId,
    );
    if (!cur.rows[0]) throw new NotFoundException(`Designation '${id}' not found`);
    const deps = await this.dbService.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt FROM hr_employees WHERE tenant_id = $1 AND LOWER(designation) = LOWER($2)`,
      [tenantId, cur.rows[0].name],
      tenantId,
    );
    if (Number(deps.rows[0]?.cnt || 0) > 0) {
      throw new ConflictException(`Designation '${cur.rows[0].name}' is assigned to active employees. Deactivate instead.`);
    }
    await this.dbService.query(`DELETE FROM hr_designations WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async listHolidays(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT id, name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS date, day_of_week AS day, description, status
       FROM hr_holidays WHERE tenant_id = $1 ORDER BY holiday_date ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createHoliday(tenantId: string, dto: { name: string; date: string; day?: string; description?: string; status?: string }) {
    const id = `hol_${crypto.randomBytes(6).toString('hex')}`;
    const day = dto.day || new Date(dto.date).toLocaleDateString('en-US', { weekday: 'long' });
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_holidays (id, tenant_id, name, holiday_date, day_of_week, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS date, day_of_week AS day, description, status`,
      [id, tenantId, dto.name.trim(), dto.date, day, dto.description || '', dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateHoliday(tenantId: string, id: string, dto: { name?: string; date?: string; day?: string; description?: string; status?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_holidays
       SET name = COALESCE($1, name), holiday_date = COALESCE($2, holiday_date),
           day_of_week = COALESCE($3, day_of_week), description = COALESCE($4, description),
           status = COALESCE($5, status), updated_at = NOW()
       WHERE tenant_id = $6 AND id = $7
       RETURNING id, name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS date, day_of_week AS day, description, status`,
      [dto.name ?? null, dto.date ?? null, dto.day ?? null, dto.description ?? null, dto.status ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Holiday '${id}' not found`);
    return res.rows[0];
  }

  async deleteHoliday(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM hr_holidays WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async upsertAttendance(tenantId: string, dto: { employeeId: string; date: string; status: string }) {
    const id = `att_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_attendance (id, tenant_id, employee_id, attendance_date, status, in_time)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (tenant_id, employee_id, attendance_date) DO UPDATE SET status = EXCLUDED.status
       RETURNING *`,
      [id, tenantId, dto.employeeId, dto.date, dto.status.toUpperCase()],
      tenantId,
    );
    return res.rows[0];
  }

  async listLeaveTypes(tenantId: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `SELECT * FROM hr_leave_types WHERE tenant_id = $1 ORDER BY leave_type_name ASC`,
      [tenantId],
      tenantId,
    );
    return res.rows;
  }

  async createLeaveType(tenantId: string, dto: { name: string; maxDaysPerYear: number; isUnpaid?: boolean; description?: string; status?: string }) {
    const id = `lt_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_leave_types (id, tenant_id, leave_type_name, max_days_per_year, is_unpaid, description, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, tenantId, dto.name.trim(), Number(dto.maxDaysPerYear || 12), Boolean(dto.isUnpaid), dto.description || '', dto.status || 'Active'],
      tenantId,
    );
    return res.rows[0];
  }

  async updateLeaveType(tenantId: string, id: string, dto: { name?: string; maxDaysPerYear?: number; status?: string; description?: string }) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_leave_types
       SET leave_type_name = COALESCE($1, leave_type_name), max_days_per_year = COALESCE($2, max_days_per_year),
           status = COALESCE($3, status), description = COALESCE($4, description)
       WHERE tenant_id = $5 AND id = $6 RETURNING *`,
      [dto.name ?? null, dto.maxDaysPerYear ?? null, dto.status ?? null, dto.description ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Leave type '${id}' not found`);
    return res.rows[0];
  }

  async deleteLeaveType(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM hr_leave_types WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async createLeave(tenantId: string, dto: { employeeId: string; leaveTypeId: string; fromDate: string; toDate: string; totalDays: number; durationType?: string; reason?: string }) {
    const id = `lap_${crypto.randomBytes(6).toString('hex')}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_leave_applications (id, tenant_id, employee_id, leave_type_id, start_date, end_date, total_days, duration_type, status, reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING', $9) RETURNING *`,
      [id, tenantId, dto.employeeId, dto.leaveTypeId, dto.fromDate, dto.toDate, Number(dto.totalDays || 1), dto.durationType || 'Full Day', dto.reason || ''],
      tenantId,
    );
    return res.rows[0];
  }

  async updateLeaveStatus(tenantId: string, id: string, status: string, approvedBy?: string) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE hr_leave_applications SET status = $1, approved_by = COALESCE($2, approved_by), updated_at = NOW()
       WHERE tenant_id = $3 AND id = $4 RETURNING *`,
      [status.toUpperCase(), approvedBy ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Leave '${id}' not found`);
    return res.rows[0];
  }

  async deleteLeave(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM hr_leave_applications WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async createPayrollSlip(tenantId: string, dto: { employeeId: string; baseSalary: number; netPay: number; status?: string }) {
    const id = `slip_${crypto.randomBytes(6).toString('hex')}`;
    const entryRes = await this.dbService.query<{ id: string }>(`SELECT id FROM hr_payroll_entries WHERE tenant_id = $1 LIMIT 1`, [tenantId], tenantId);
    const payrollEntryId = entryRes.rows[0]?.id || 'pay_2026_02';
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO hr_salary_slips (id, tenant_id, payroll_entry_id, employee_id, period_start, period_end, base_salary, gross_pay, total_deductions, net_pay, status)
       VALUES ($1, $2, $3, $4, CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE, $5, $5, $6, $7, $8) RETURNING *`,
      [id, tenantId, payrollEntryId, dto.employeeId, Number(dto.baseSalary), Math.max(0, Number(dto.baseSalary) - Number(dto.netPay)), Number(dto.netPay), dto.status || 'SUBMITTED'],
      tenantId,
    );
    return res.rows[0];
  }

  async deletePayrollSlip(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM hr_salary_slips WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  async createAsset(tenantId: string, dto: AssetDto) {
    const id = `ast_${crypto.randomBytes(6).toString('hex')}`;
    const assetCode = dto.assetCode || `AST-${Date.now().toString().slice(-5)}`;
    const res = await this.dbService.query<Record<string, unknown>>(
      `INSERT INTO ast_assets (
         id, tenant_id, asset_code, asset_name, category, purchase_date, purchase_cost, current_value,
         assignee_user_id, assignee_name, assignee_email, assignee_avatar, purchase_from,
         manufacturer, model, serial_number, supplier, asset_condition, warranty, warranty_end,
         description, approval_status, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'ACTIVE') RETURNING *`,
      [
        id, tenantId, assetCode, dto.assetName.trim(), dto.category || 'MEDICAL_EQUIPMENT',
        dto.purchaseDate || new Date().toISOString().slice(0, 10), Number(dto.amount || 0),
        dto.userId || null, dto.userName || null, dto.userEmail || null, dto.userAvatar || null,
        dto.purchaseFrom || null, dto.manufacturer || null, dto.model || null, dto.serialNumber || null,
        dto.supplier || null, dto.condition || 'Good', dto.warranty || '2 Years', dto.warrantyEnd || null,
        dto.description || null, dto.status || 'Approved',
      ],
      tenantId,
    );
    return res.rows[0];
  }

  async updateAsset(tenantId: string, id: string, dto: Partial<AssetDto>) {
    const res = await this.dbService.query<Record<string, unknown>>(
      `UPDATE ast_assets
       SET asset_name = COALESCE($1, asset_name), purchase_cost = COALESCE($2, purchase_cost),
           assignee_user_id = COALESCE($3, assignee_user_id), assignee_name = COALESCE($4, assignee_name),
           manufacturer = COALESCE($5, manufacturer), model = COALESCE($6, model),
           serial_number = COALESCE($7, serial_number), approval_status = COALESCE($8, approval_status),
           description = COALESCE($9, description), updated_at = NOW()
       WHERE tenant_id = $10 AND id = $11 RETURNING *`,
      [dto.assetName ?? null, dto.amount ?? null, dto.userId ?? null, dto.userName ?? null, dto.manufacturer ?? null, dto.model ?? null, dto.serialNumber ?? null, dto.status ?? null, dto.description ?? null, tenantId, id],
      tenantId,
    );
    if (!res.rows[0]) throw new NotFoundException(`Asset '${id}' not found`);
    return res.rows[0];
  }

  async deleteAsset(tenantId: string, id: string) {
    await this.dbService.query(`DELETE FROM ast_assets WHERE tenant_id = $1 AND id = $2`, [tenantId, id], tenantId);
    return { deleted: true, id };
  }

  private async resolveDepartmentId(tenantId: string, departmentId?: string): Promise<string> {
    if (departmentId) return departmentId;
    const res = await this.dbService.query<{ id: string }>(`SELECT id FROM hr_departments WHERE tenant_id = $1 LIMIT 1`, [tenantId], tenantId);
    return res.rows[0]?.id || 'dep_administration';
  }

  private async resolveRoleDisplayName(tenantId: string, rawRole: string): Promise<string> {
    const trimmed = rawRole.trim();
    if (!trimmed) return 'Staff';
    try {
      const res = await this.dbService.query<{ name: string }>(
        `SELECT name FROM roles WHERE (id = $1 OR code = $1 OR LOWER(name) = LOWER($1)) AND (tenant_id = $2 OR tenant_id = 'system') AND deleted_at IS NULL LIMIT 1`,
        [trimmed, tenantId],
        tenantId,
      );
      if (res.rows[0]?.name) return res.rows[0].name;
    } catch {
      // Preserve explicit label when lookup unavailable
    }
    return /^role_[a-z0-9_]+$/i.test(trimmed) ? 'Staff' : trimmed;
  }
}
