import { Test, TestingModule } from '@nestjs/testing';
import { HrService } from './hr.service';
import { BadRequestException } from '@nestjs/common';

describe('HrService (Wave 6 - Enterprise HR & Payroll)', () => {
  let service: HrService;
  const tenantId = 'tenant_hr_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HrService],
    }).compile();

    service = module.get<HrService>(HrService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Employee & Organization Lifecycle', () => {
    it('should create departments and employees with initial salary structure', async () => {
      const dept = await service.createDepartment(tenantId, {
        departmentName: 'Engineering',
      });
      expect(dept.id).toBeDefined();

      const emp = await service.createEmployee(tenantId, {
        employeeNumber: 'EMP-001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@enterprise.corp',
        departmentId: dept.id,
        designation: 'Senior Backend Engineer',
        employmentType: 'FULL_TIME',
        joiningDate: '2025-01-15',
        baseSalary: 8000,
      });

      expect(emp.id).toBeDefined();
      expect(emp.status).toBe('ACTIVE');
      expect(emp.baseSalary).toBe(8000);
    });
  });

  describe('Attendance & Shift Lateness Checks', () => {
    it('should compute lateness past shift grace period', async () => {
      const emp = await service.createEmployee(tenantId, {
        employeeNumber: 'EMP-002',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@enterprise.corp',
        departmentId: 'dept_eng',
        designation: 'DevOps Lead',
        employmentType: 'FULL_TIME',
        joiningDate: '2025-02-01',
        baseSalary: 9000,
      });

      // Shift: 09:00 to 17:00, 15 min grace period
      const shift = await service.createShift(tenantId, {
        shiftName: 'Morning Shift',
        startTime: '09:00',
        endTime: '17:00',
        gracePeriodMinutes: 15,
      });

      // Employee punches in at 09:35 (20 minutes past grace period)
      const inTime = new Date();
      inTime.setHours(9, 35, 0, 0);

      const att = await service.recordAttendance(tenantId, {
        employeeId: emp.id,
        attendanceDate: '2026-10-17',
        status: 'PRESENT',
        inTime: inTime.toISOString(),
        shiftId: shift.id,
      });

      expect(att.status).toBe('PRESENT');
      expect(att.lateMinutes).toBe(20);
    });
  });

  describe('Leave Management & Balance Invariants', () => {
    it('should enforce leave balance and decrement upon approval', async () => {
      const emp = await service.createEmployee(tenantId, {
        employeeNumber: 'EMP-003',
        firstName: 'Alice',
        lastName: 'Wong',
        email: 'alice@enterprise.corp',
        departmentId: 'dept_eng',
        designation: 'QA Architect',
        employmentType: 'FULL_TIME',
        joiningDate: '2025-03-01',
        baseSalary: 7500,
      });

      const leaveType = await service.createLeaveType(tenantId, {
        leaveTypeName: 'Paid Annual Leave',
        maxDaysPerYear: 20,
        isUnpaid: false,
      });

      // Allocate 10 days for 2026
      await service.allocateLeave(tenantId, {
        employeeId: emp.id,
        leaveTypeId: leaveType.id,
        year: 2026,
        totalDays: 10,
      });

      // Apply for 3 days
      const app = await service.applyLeave(tenantId, {
        employeeId: emp.id,
        leaveTypeId: leaveType.id,
        startDate: '2026-11-01',
        endDate: '2026-11-03',
        totalDays: 3,
        reason: 'Family vacation',
      });
      expect(app.status).toBe('PENDING');

      // Approve leave
      const approved = await service.approveLeave(tenantId, app.id, 'mgr_01');
      expect(approved.status).toBe('APPROVED');

      // Verify remaining balance: 10 - 3 = 7 days
      const alloc = await service.getLeaveAllocation(tenantId, emp.id, leaveType.id, 2026);
      expect(alloc?.usedDays).toBe(3);
      expect(alloc?.remainingDays).toBe(7);

      // Attempting to apply for 10 days when only 7 remain must fail
      await expect(
        service.applyLeave(tenantId, {
          employeeId: emp.id,
          leaveTypeId: leaveType.id,
          startDate: '2026-12-01',
          endDate: '2026-12-10',
          totalDays: 10,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Salary Structure & Monthly Payroll Processing', () => {
    it('should compute gross pay, deductions, net pay and generate payroll batch', async () => {
      const emp = await service.createEmployee(tenantId, {
        employeeNumber: 'EMP-004',
        firstName: 'Bob',
        lastName: 'Miller',
        email: 'bob@enterprise.corp',
        departmentId: 'dept_finance',
        designation: 'Staff Accountant',
        employmentType: 'FULL_TIME',
        joiningDate: '2025-01-01',
        baseSalary: 6000,
      });

      // Setup salary components: Base $6,000 + Housing $1,000 + Transport $500 = Gross $7,500
      // Deductions: Tax $800 + Health Insurance $200 = Total Deductions $1,000
      // Net Pay = $6,500
      await service.setSalaryStructure(tenantId, {
        employeeId: emp.id,
        baseSalary: 6000,
        allowances: [
          { componentName: 'Housing Allowance', amount: 1000 },
          { componentName: 'Transport Allowance', amount: 500 },
        ],
        deductions: [
          { componentName: 'Income Tax', amount: 800 },
          { componentName: 'Health Insurance', amount: 200 },
        ],
      });

      const payroll = await service.processPayroll(tenantId, {
        periodStart: '2026-10-01',
        periodEnd: '2026-10-31',
      });

      expect(payroll.payrollEntry.id).toBeDefined();
      expect(payroll.salarySlips.length).toBeGreaterThan(0);

      const bobSlip = payroll.salarySlips.find((s) => s.employeeId === emp.id);
      expect(bobSlip).toBeDefined();
      expect(bobSlip?.grossPay).toBe(7500);
      expect(bobSlip?.totalDeductions).toBe(1000);
      expect(bobSlip?.netPay).toBe(6500);
    });
  });
});
