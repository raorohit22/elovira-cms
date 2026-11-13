import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { AccountingService } from '../accounting/accounting.service';
import {
  DepartmentRecord,
  EmployeeRecord,
  ShiftRecord,
  AttendanceRecord,
  LeaveTypeRecord,
  LeaveAllocationRecord,
  LeaveApplicationRecord,
  SalaryStructureRecord,
  SalarySlipRecord,
  PayrollEntryRecord,
  EmployeeStatus,
} from './hr.types';
import { CreateDepartmentDto } from './dtos/create-department.dto';
import { CreateEmployeeDto } from './dtos/create-employee.dto';
import { CreateShiftDto } from './dtos/create-shift.dto';
import { RecordAttendanceDto } from './dtos/record-attendance.dto';
import { CreateLeaveTypeDto } from './dtos/create-leave-type.dto';
import { AllocateLeaveDto } from './dtos/allocate-leave.dto';
import { ApplyLeaveDto } from './dtos/apply-leave.dto';
import { CreateSalaryStructureDto } from './dtos/create-salary-structure.dto';
import { ProcessPayrollDto } from './dtos/process-payroll.dto';

@Injectable()
export class HrService {
  private readonly logger = new Logger(HrService.name);

  // In-memory tenant caches for high-performance and isolated testing
  private readonly departments = new Map<string, DepartmentRecord>();
  private readonly employees = new Map<string, EmployeeRecord>();
  private readonly shifts = new Map<string, ShiftRecord>();
  private readonly attendanceRecords = new Map<string, AttendanceRecord>();
  private readonly leaveTypes = new Map<string, LeaveTypeRecord>();
  private readonly leaveAllocations = new Map<string, LeaveAllocationRecord>(); // key: employeeId_leaveTypeId_year
  private readonly leaveApplications = new Map<string, LeaveApplicationRecord>();
  private readonly salaryStructures = new Map<string, SalaryStructureRecord>(); // key: employeeId
  private readonly salarySlips = new Map<string, SalarySlipRecord>();
  private readonly payrollEntries = new Map<string, PayrollEntryRecord>();

  constructor(
    @Optional() private readonly accountingService?: AccountingService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // Department & Organization
  // ==========================================================================

  async createDepartment(tenantId: string, dto: CreateDepartmentDto): Promise<DepartmentRecord> {
    const id = `dept_${crypto.randomBytes(8).toString('hex')}`;
    const record: DepartmentRecord = {
      id,
      tenantId,
      departmentName: dto.departmentName.trim(),
      parentDepartmentId: dto.parentDepartmentId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_departments (id, tenant_id, department_name, parent_department_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, tenantId, record.departmentName, record.parentDepartmentId, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_departments failed: ${(err as Error).message}`);
      }
    }

    this.departments.set(id, record);
    this.logger.log(`[HrService] Created Department '${record.departmentName}' for tenant: ${tenantId}`);
    return record;
  }

  // ==========================================================================
  // Employee Master Lifecycle
  // ==========================================================================

  async createEmployee(tenantId: string, dto: CreateEmployeeDto): Promise<EmployeeRecord> {
    const empNum = dto.employeeNumber.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM hr_employees WHERE tenant_id = $1 AND employee_number = $2`,
        [tenantId, empNum],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Employee number '${empNum}' already exists for tenant '${tenantId}'`);
      }
    }

    for (const e of this.employees.values()) {
      if (e.tenantId === tenantId && e.employeeNumber === empNum) {
        throw new ConflictException(`Employee number '${empNum}' already exists for tenant '${tenantId}'`);
      }
    }

    const id = `emp_${crypto.randomBytes(8).toString('hex')}`;
    const record: EmployeeRecord = {
      id,
      tenantId,
      employeeNumber: empNum,
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      email: dto.email.trim().toLowerCase(),
      departmentId: dto.departmentId,
      designation: dto.designation.trim(),
      status: dto.status || 'ACTIVE',
      employmentType: dto.employmentType,
      joiningDate: new Date(dto.joiningDate),
      baseSalary: dto.baseSalary,
      currency: dto.currency || 'USD',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_employees (id, tenant_id, employee_number, first_name, last_name, email, department_id, designation, status, employment_type, joining_date, base_salary, currency, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
          [
            id,
            tenantId,
            record.employeeNumber,
            record.firstName,
            record.lastName,
            record.email,
            record.departmentId,
            record.designation,
            record.status,
            record.employmentType,
            record.joiningDate,
            record.baseSalary,
            record.currency,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_employees failed: ${(err as Error).message}`);
      }
    }

    this.employees.set(id, record);

    // Setup initial salary structure
    await this.setSalaryStructure(tenantId, {
      employeeId: id,
      baseSalary: record.baseSalary,
      currency: record.currency,
    });

    this.logger.log(`[HrService] Created Employee ${record.employeeNumber} (${record.firstName} ${record.lastName})`);
    return record;
  }

  async updateEmployeeStatus(tenantId: string, employeeId: string, status: EmployeeStatus): Promise<EmployeeRecord> {
    const emp = await this.getEmployee(tenantId, employeeId);
    emp.status = status;
    emp.updatedAt = new Date();

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE hr_employees SET status = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [status, emp.updatedAt, employeeId, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB update employee status failed: ${(err as Error).message}`);
      }
    }

    this.employees.set(employeeId, emp);
    return emp;
  }

  // ==========================================================================
  // Shifts & Daily Attendance
  // ==========================================================================

  async createShift(tenantId: string, dto: CreateShiftDto): Promise<ShiftRecord> {
    const id = `shf_${crypto.randomBytes(8).toString('hex')}`;
    const record: ShiftRecord = {
      id,
      tenantId,
      shiftName: dto.shiftName.trim(),
      startTime: dto.startTime.trim(),
      endTime: dto.endTime.trim(),
      gracePeriodMinutes: dto.gracePeriodMinutes,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_shifts (id, tenant_id, shift_name, start_time, end_time, grace_period_minutes, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [id, tenantId, record.shiftName, record.startTime, record.endTime, record.gracePeriodMinutes, record.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_shifts failed: ${(err as Error).message}`);
      }
    }

    this.shifts.set(id, record);
    return record;
  }

  async recordAttendance(tenantId: string, dto: RecordAttendanceDto): Promise<AttendanceRecord> {
    await this.getEmployee(tenantId, dto.employeeId);
    const id = `att_${crypto.randomBytes(8).toString('hex')}`;

    let lateMinutes = 0;
    if (dto.inTime && dto.shiftId) {
      let shift = this.shifts.get(dto.shiftId);
      if (this.dbService?.getPool?.()) {
        const sRes = await this.dbService.query<{
          id: string;
          tenant_id: string;
          shift_name: string;
          start_time: string;
          end_time: string;
          grace_period_minutes: number | string;
          created_at: Date;
          updated_at: Date;
        }>(
          `SELECT id, tenant_id, shift_name, start_time, end_time, grace_period_minutes, created_at, updated_at
           FROM hr_shifts WHERE id = $1 AND tenant_id = $2`,
          [dto.shiftId, tenantId],
          tenantId,
        );
        if (sRes.rows.length > 0) {
          const r = sRes.rows[0];
          shift = {
            id: r.id,
            tenantId: r.tenant_id,
            shiftName: r.shift_name,
            startTime: r.start_time,
            endTime: r.end_time,
            gracePeriodMinutes: Number(r.grace_period_minutes),
            createdAt: new Date(r.created_at),
            
          };
        }
      }
      if (shift) {
        const inDate = new Date(dto.inTime);
        const [shiftHour, shiftMin] = shift.startTime.split(':').map((n) => parseInt(n, 10));
        const shiftStart = new Date(inDate);
        shiftStart.setHours(shiftHour, shiftMin, 0, 0);

        const diffMins = Math.round((inDate.getTime() - shiftStart.getTime()) / (60 * 1000));
        if (diffMins > shift.gracePeriodMinutes) {
          lateMinutes = diffMins - shift.gracePeriodMinutes;
        }
      }
    }

    const record: AttendanceRecord = {
      id,
      tenantId,
      employeeId: dto.employeeId,
      attendanceDate: dto.attendanceDate,
      status: dto.status,
      inTime: dto.inTime ? new Date(dto.inTime) : null,
      outTime: dto.outTime ? new Date(dto.outTime) : null,
      shiftId: dto.shiftId || null,
      lateMinutes,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_attendance (id, tenant_id, employee_id, attendance_date, status, in_time, out_time, shift_id, late_minutes, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            id,
            tenantId,
            record.employeeId,
            record.attendanceDate,
            record.status,
            record.inTime,
            record.outTime,
            record.shiftId,
            record.lateMinutes,
            record.createdAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_attendance failed: ${(err as Error).message}`);
      }
    }

    this.attendanceRecords.set(id, record);
    return record;
  }

  // ==========================================================================
  // Leave Types, Allocations & Applications
  // ==========================================================================

  async createLeaveType(tenantId: string, dto: CreateLeaveTypeDto): Promise<LeaveTypeRecord> {
    const id = `lt_${crypto.randomBytes(8).toString('hex')}`;
    const record: LeaveTypeRecord = {
      id,
      tenantId,
      leaveTypeName: dto.leaveTypeName.trim(),
      maxDaysPerYear: dto.maxDaysPerYear,
      isUnpaid: !!dto.isUnpaid,
      createdAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_leave_types (id, tenant_id, leave_type_name, max_days_per_year, is_unpaid, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, tenantId, record.leaveTypeName, record.maxDaysPerYear, record.isUnpaid, record.createdAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_leave_types failed: ${(err as Error).message}`);
      }
    }

    this.leaveTypes.set(id, record);
    return record;
  }

  async allocateLeave(tenantId: string, dto: AllocateLeaveDto): Promise<LeaveAllocationRecord> {
    await this.getEmployee(tenantId, dto.employeeId);
    const key = `${dto.employeeId}_${dto.leaveTypeId}_${dto.year}`;

    const id = `la_${crypto.randomBytes(8).toString('hex')}`;
    const record: LeaveAllocationRecord = {
      id,
      tenantId,
      employeeId: dto.employeeId,
      leaveTypeId: dto.leaveTypeId,
      year: dto.year,
      totalDays: dto.totalDays,
      usedDays: 0,
      remainingDays: dto.totalDays,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_leave_allocations (id, tenant_id, employee_id, leave_type_id, year, total_days, used_days, remaining_days, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            id,
            tenantId,
            record.employeeId,
            record.leaveTypeId,
            record.year,
            record.totalDays,
            record.usedDays,
            record.remainingDays,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_leave_allocations failed: ${(err as Error).message}`);
      }
    }

    this.leaveAllocations.set(key, record);
    return record;
  }

  async applyLeave(tenantId: string, dto: ApplyLeaveDto): Promise<LeaveApplicationRecord> {
    await this.getEmployee(tenantId, dto.employeeId);
    let leaveType = this.leaveTypes.get(dto.leaveTypeId);
    if (this.dbService?.getPool?.()) {
      const ltRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        leave_type_name: string;
        max_days_per_year: number | string;
        is_carry_forward: boolean;
        is_unpaid: boolean;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, leave_type_name, max_days_per_year, is_unpaid, created_at
         FROM hr_leave_types WHERE id = $1 AND tenant_id = $2`,
        [dto.leaveTypeId, tenantId],
        tenantId,
      );
      if (ltRes.rows.length > 0) {
        const r = ltRes.rows[0];
        leaveType = {
          id: r.id,
          tenantId: r.tenant_id,
          leaveTypeName: r.leave_type_name,
          maxDaysPerYear: Number(r.max_days_per_year),
          isUnpaid: r.is_unpaid,
          createdAt: new Date(r.created_at),
        };
      }}
    if (!leaveType || leaveType.tenantId !== tenantId) {
      throw new NotFoundException(`Leave type '${dto.leaveTypeId}' not found`);
    }

    const year = new Date(dto.startDate).getFullYear();
    const alloc = await this.getLeaveAllocation(tenantId, dto.employeeId, dto.leaveTypeId, year);

    // Invariant: Balance check for paid leave
    if (!leaveType.isUnpaid) {
      if (!alloc || alloc.remainingDays < dto.totalDays) {
        const available = alloc ? alloc.remainingDays : 0;
        throw new BadRequestException(
          `Insufficient leave balance for '${leaveType.leaveTypeName}'. Requested: ${dto.totalDays}, Available: ${available}`,
        );
      }
    }

    const id = `lap_${crypto.randomBytes(8).toString('hex')}`;
    const record: LeaveApplicationRecord = {
      id,
      tenantId,
      employeeId: dto.employeeId,
      leaveTypeId: dto.leaveTypeId,
      startDate: dto.startDate,
      endDate: dto.endDate,
      totalDays: dto.totalDays,
      status: 'PENDING',
      reason: dto.reason?.trim() || null,
      approvedBy: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_leave_applications (id, tenant_id, employee_id, leave_type_id, start_date, end_date, total_days, status, reason, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [
            id,
            tenantId,
            record.employeeId,
            record.leaveTypeId,
            record.startDate,
            record.endDate,
            record.totalDays,
            record.status,
            record.reason,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_leave_applications failed: ${(err as Error).message}`);
      }
    }

    this.leaveApplications.set(id, record);
    return record;
  }

  async approveLeave(tenantId: string, applicationId: string, approverId: string): Promise<LeaveApplicationRecord> {
    let app = this.leaveApplications.get(applicationId);
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        employee_id: string;
        leave_type_id: string;
        start_date: string;
        end_date: string;
        total_days: number | string;
        status: any;
        reason: string | null;
        approved_by: string | null;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, employee_id, leave_type_id, start_date, end_date, total_days,
                status, reason, approved_by, created_at, updated_at
         FROM hr_leave_applications WHERE id = $1 AND tenant_id = $2`,
        [applicationId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Leave application '${applicationId}' not found`);
      }
      const r = res.rows[0];
      app = {
        id: r.id,
        tenantId: r.tenant_id,
        employeeId: r.employee_id,
        leaveTypeId: r.leave_type_id,
        startDate: r.start_date,
        endDate: r.end_date,
        totalDays: Number(r.total_days),
        status: r.status,
        reason: r.reason || null,
        approvedBy: r.approved_by || null,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    if (!app || app.tenantId !== tenantId) {
      throw new NotFoundException(`Leave application '${applicationId}' not found`);
    }
    if (app.status !== 'PENDING') {
      throw new BadRequestException(`Leave application is already ${app.status}`);
    }

    app.status = 'APPROVED';
    app.approvedBy = approverId;
    app.updatedAt = new Date();

    // Deduct leave balance
    const year = new Date(app.startDate).getFullYear();
    const allocKey = `${app.employeeId}_${app.leaveTypeId}_${year}`;
    const alloc = this.leaveAllocations.get(allocKey);
    if (alloc) {
      alloc.usedDays += app.totalDays;
      alloc.remainingDays = Math.max(0, alloc.totalDays - alloc.usedDays);
      alloc.updatedAt = new Date();
      this.leaveAllocations.set(allocKey, alloc);
    }

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `UPDATE hr_leave_applications SET status = 'APPROVED', approved_by = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
          [approverId, app.updatedAt, applicationId, tenantId],
          tenantId,
        );
        await this.dbService.query(
          `UPDATE hr_leave_allocations
           SET used_days = used_days + $1, remaining_days = GREATEST(0, total_days - (used_days + $1)), updated_at = $2
           WHERE tenant_id = $3 AND employee_id = $4 AND leave_type_id = $5 AND year = $6`,
          [app.totalDays, app.updatedAt, tenantId, app.employeeId, app.leaveTypeId, year],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB update approveLeave failed: ${(err as Error).message}`);
      }
    }

    this.leaveApplications.set(applicationId, app);
    return app;
  }

  // ==========================================================================
  // Salary Structure & Payroll Processing
  // ==========================================================================

  async setSalaryStructure(tenantId: string, dto: CreateSalaryStructureDto): Promise<SalaryStructureRecord> {
    await this.getEmployee(tenantId, dto.employeeId);
    const id = `sst_${crypto.randomBytes(8).toString('hex')}`;

    const allowances = dto.allowances || [];
    const deductions = dto.deductions || [];

    const record: SalaryStructureRecord = {
      id,
      tenantId,
      employeeId: dto.employeeId,
      baseSalary: dto.baseSalary,
      allowances,
      deductions,
      currency: dto.currency || 'USD',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_salary_structures (id, tenant_id, employee_id, base_salary, allowances, deductions, currency, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (tenant_id, employee_id) DO UPDATE
           SET base_salary = EXCLUDED.base_salary, allowances = EXCLUDED.allowances, deductions = EXCLUDED.deductions, updated_at = NOW()`,
          [
            id,
            tenantId,
            record.employeeId,
            record.baseSalary,
            JSON.stringify(record.allowances),
            JSON.stringify(record.deductions),
            record.currency,
            record.createdAt,
            record.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB upsert hr_salary_structures failed: ${(err as Error).message}`);
      }
    }

    this.salaryStructures.set(dto.employeeId, record);
    return record;
  }

  async processPayroll(tenantId: string, dto: ProcessPayrollDto): Promise<{ payrollEntry: PayrollEntryRecord; salarySlips: SalarySlipRecord[] }> {
    const entryId = `pay_${crypto.randomBytes(8).toString('hex')}`;
    const currency = dto.currency || 'USD';

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    const slips: SalarySlipRecord[] = [];

    // Process all ACTIVE and PROBATION employees
    let empsToProcess: EmployeeRecord[] = [];
    if (this.dbService?.getPool?.()) {
      const empRes = await this.dbService.query<{
        id: string;
        tenant_id: string;
        employee_number: string;
        first_name: string;
        last_name: string;
        email: string;
        department_id: string;
        designation: string;
        status: any;
        employment_type: any;
        joining_date: Date;
        base_salary: number | string;
        currency: string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, employee_number, first_name, last_name, email, department_id,
                designation, status, employment_type, joining_date, base_salary, currency, created_at, updated_at
         FROM hr_employees
         WHERE tenant_id = $1 AND status IN ('ACTIVE', 'PROBATION')`,
        [tenantId],
        tenantId,
      );
      empsToProcess = empRes.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        employeeNumber: r.employee_number,
        firstName: r.first_name,
        lastName: r.last_name,
        email: r.email,
        departmentId: r.department_id,
        designation: r.designation,
        status: r.status,
        employmentType: r.employment_type,
        joiningDate: new Date(r.joining_date),
        baseSalary: Number(r.base_salary),
        currency: r.currency,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    } else {
      empsToProcess = Array.from(this.employees.values()).filter(
        (emp) => emp.tenantId === tenantId && (emp.status === 'ACTIVE' || emp.status === 'PROBATION'),
      );
    }

    for (const emp of empsToProcess) {
      if (emp.tenantId === tenantId && (emp.status === 'ACTIVE' || emp.status === 'PROBATION')) {
        let structure = this.salaryStructures.get(emp.id);
        if (this.dbService?.getPool?.()) {
          const strRes = await this.dbService.query<{
            id: string;
            tenant_id: string;
            employee_id: string;
            base_salary: number | string;
            allowances: any;
            deductions: any;
            currency: string;
            created_at: Date;
            updated_at: Date;
          }>(
            `SELECT id, tenant_id, employee_id, base_salary, allowances, deductions, currency, created_at, updated_at
             FROM hr_salary_structures WHERE employee_id = $1 AND tenant_id = $2`,
            [emp.id, tenantId],
            tenantId,
          );
          if (strRes.rows.length > 0) {
            const sr = strRes.rows[0];
            const allowances = typeof sr.allowances === 'string' ? JSON.parse(sr.allowances) : (sr.allowances || []);
            const deductions = typeof sr.deductions === 'string' ? JSON.parse(sr.deductions) : (sr.deductions || []);
            structure = {
              id: sr.id,
              tenantId: sr.tenant_id,
              employeeId: sr.employee_id,
              baseSalary: Number(sr.base_salary),
              allowances,
              deductions,
              currency: sr.currency,
              createdAt: new Date(sr.created_at),
              updatedAt: new Date(sr.updated_at),
            };
          }
        }
        if (!structure) {
          structure = {
            id: 'def',
            tenantId,
            employeeId: emp.id,
            baseSalary: emp.baseSalary,
            allowances: [],
            deductions: [],
            currency: emp.currency,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
        }

        const totalAllowances = structure.allowances.reduce((sum, a) => sum + a.amount, 0);
        const standardDeductions = structure.deductions.reduce((sum, d) => sum + d.amount, 0);

        const grossPay = Math.round((structure.baseSalary + totalAllowances) * 100) / 100;
        const totalDed = Math.round(standardDeductions * 100) / 100;
        const netPay = Math.max(0, Math.round((grossPay - totalDed) * 100) / 100);

        const slipId = `slp_${crypto.randomBytes(8).toString('hex')}`;
        const slip: SalarySlipRecord = {
          id: slipId,
          tenantId,
          payrollEntryId: entryId,
          employeeId: emp.id,
          periodStart: dto.periodStart,
          periodEnd: dto.periodEnd,
          baseSalary: structure.baseSalary,
          grossPay,
          totalDeductions: totalDed,
          netPay,
          status: 'SUBMITTED',
          journalEntryId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        this.salarySlips.set(slipId, slip);
        slips.push(slip);

        totalGross += grossPay;
        totalDeductions += totalDed;
        totalNet += netPay;
      }
    }

    totalGross = Math.round(totalGross * 100) / 100;
    totalDeductions = Math.round(totalDeductions * 100) / 100;
    totalNet = Math.round(totalNet * 100) / 100;

    const payrollEntry: PayrollEntryRecord = {
      id: entryId,
      tenantId,
      periodStart: dto.periodStart,
      periodEnd: dto.periodEnd,
      postingDate: new Date(),
      totalGross,
      totalDeductions,
      totalNet,
      currency,
      status: 'SUBMITTED',
      slipsCount: slips.length,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO hr_payroll_entries (id, tenant_id, period_start, period_end, posting_date, total_gross, total_deductions, total_net, currency, status, slips_count, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            entryId,
            tenantId,
            payrollEntry.periodStart,
            payrollEntry.periodEnd,
            payrollEntry.postingDate,
            payrollEntry.totalGross,
            payrollEntry.totalDeductions,
            payrollEntry.totalNet,
            payrollEntry.currency,
            payrollEntry.status,
            payrollEntry.slipsCount,
            payrollEntry.createdAt,
            payrollEntry.updatedAt,
          ],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[HrService] DB insert hr_payroll_entries failed: ${(err as Error).message}`);
      }
    }

    this.payrollEntries.set(entryId, payrollEntry);
    this.logger.log(`[HrService] Processed Payroll ${entryId}: ${slips.length} slips, Gross: $${totalGross}, Net: $${totalNet}`);
    return { payrollEntry, salarySlips: slips };
  }

  // ==========================================================================
  // Lookups
  // ==========================================================================

  async getEmployee(tenantId: string, id: string): Promise<EmployeeRecord> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        employee_number: string;
        first_name: string;
        last_name: string;
        email: string;
        department_id: string | null;
        designation: string;
        status: any;
        employment_type: any;
        joining_date: Date;
        base_salary: string | number;
        currency: string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, employee_number, first_name, last_name, email, department_id,
                designation, status, employment_type, joining_date, base_salary, currency, created_at, updated_at
         FROM hr_employees
         WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Employee '${id}' not found for tenant '${tenantId}'`);
      }
      const r = res.rows[0];
      return {
        id: r.id,
        tenantId: r.tenant_id,
        employeeNumber: r.employee_number,
        firstName: r.first_name,
        lastName: r.last_name,
        email: r.email,
        departmentId: r.department_id || undefined,
        designation: r.designation,
        status: r.status,
        employmentType: r.employment_type,
        joiningDate: new Date(r.joining_date),
        baseSalary: Number(r.base_salary),
        currency: r.currency,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      };
    }

    const emp = this.employees.get(id);
    if (!emp || emp.tenantId !== tenantId) {
      throw new NotFoundException(`Employee '${id}' not found for tenant '${tenantId}'`);
    }
    return emp;
  }

  async listEmployees(tenantId: string): Promise<EmployeeRecord[]> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        employee_number: string;
        first_name: string;
        last_name: string;
        email: string;
        department_id: string | null;
        designation: string;
        status: any;
        employment_type: any;
        joining_date: Date;
        base_salary: string | number;
        currency: string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, employee_number, first_name, last_name, email, department_id,
                designation, status, employment_type, joining_date, base_salary, currency, created_at, updated_at
         FROM hr_employees
         WHERE tenant_id = $1
         ORDER BY employee_number ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map((r) => ({
        id: r.id,
        tenantId: r.tenant_id,
        employeeNumber: r.employee_number,
        firstName: r.first_name,
        lastName: r.last_name,
        email: r.email,
        departmentId: r.department_id || undefined,
        designation: r.designation,
        status: r.status,
        employmentType: r.employment_type,
        joiningDate: new Date(r.joining_date),
        baseSalary: Number(r.base_salary),
        currency: r.currency,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      }));
    }

    return Array.from(this.employees.values()).filter((e) => e.tenantId === tenantId);
  }

  async getLeaveAllocation(tenantId: string, employeeId: string, leaveTypeId: string, year: number): Promise<LeaveAllocationRecord | undefined> {
    if (this.dbService?.getPool?.()) {
      const res = await this.dbService.query<{
        id: string;
        tenant_id: string;
        employee_id: string;
        leave_type_id: string;
        year: number;
        total_days: number | string;
        used_days: number | string;
        remaining_days: number | string;
        created_at: Date;
        updated_at: Date;
      }>(
        `SELECT id, tenant_id, employee_id, leave_type_id, year, total_days, used_days, remaining_days, created_at, updated_at
         FROM hr_leave_allocations
         WHERE tenant_id = $1 AND employee_id = $2 AND leave_type_id = $3 AND year = $4`,
        [tenantId, employeeId, leaveTypeId, year],
        tenantId,
      );
      if (res.rows.length > 0) {
        const r = res.rows[0];
        return {
          id: r.id,
          tenantId: r.tenant_id,
          employeeId: r.employee_id,
          leaveTypeId: r.leave_type_id,
          year: r.year,
          totalDays: Number(r.total_days),
          usedDays: Number(r.used_days),
          remainingDays: Number(r.remaining_days),
          createdAt: new Date(r.created_at),
          updatedAt: new Date(r.updated_at),
        };
      }
    }

    const key = `${employeeId}_${leaveTypeId}_${year}`;
    const alloc = this.leaveAllocations.get(key);
    if (alloc && alloc.tenantId === tenantId) {
      return alloc;
    }
    return undefined;
  }
}
