/**
 * @fileoverview Operational, HRM & Assets Master Data Seeder
 * @module infrastructure/database/operational-seeder.service
 * @description
 * Seeds enterprise-grade HRM, asset, and operational expense data into PostgreSQL:
 * - Hospital & Clinic departments and organizational hierarchy
 * - Medical and administrative staff employees
 * - Clinic shift definitions and daily attendance records
 * - Leave policies, annual entitlements, and leave applications
 * - Employee salary structures, monthly payroll entries, and salary slips
 * - High-value medical equipment and clinical fixed assets
 * - Operational expense claims with approval workflows
 *
 * @enterprise-standard MNC Enterprise Healthcare Seeding Standard
 */

import { Injectable, Logger } from '@nestjs/common';
import { PoolClient } from 'pg';

@Injectable()
export class OperationalSeederService {
  private readonly logger = new Logger(OperationalSeederService.name);

  /**
   * Seeds all operational, HRM, asset, and expense entities within the transaction.
   *
   * @param client - Active PostgreSQL client transaction.
   * @param tenantId - Scoped tenant identifier (defaults to 'system').
   */
  async seedOperationalData(client: PoolClient, tenantId = 'system'): Promise<void> {
    this.logger.log(`[OperationalSeeder] Seeding enterprise operational & HRM data for tenant '${tenantId}'...`);

    // 1. HR Departments & Organization Hierarchy
    await client.query(`
      INSERT INTO hr_departments (id, tenant_id, department_name, parent_department_id)
      VALUES
        ('dep_cardiology', $1, 'Cardiology', NULL),
        ('dep_internal_med', $1, 'Internal Medicine', NULL),
        ('dep_pediatrics', $1, 'Pediatrics', NULL),
        ('dep_dermatology', $1, 'Dermatology', NULL),
        ('dep_pathology', $1, 'Pathology & Diagnostic Laboratory', NULL),
        ('dep_pharmacy', $1, 'Clinical Pharmacy', NULL),
        ('dep_nursing', $1, 'Inpatient & Outpatient Nursing', NULL),
        ('dep_administration', $1, 'Hospital Administration', NULL)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 2. HR Employee Master Records
    await client.query(`
      INSERT INTO hr_employees (id, tenant_id, employee_number, first_name, last_name, email, department_id, designation, status, employment_type, joining_date, base_salary, currency)
      VALUES
        ('emp_marcus_smith', $1, 'EMP-001', 'Marcus', 'Smith', 'dr.smith@elovira.dev', 'dep_cardiology', 'Senior Consultant Cardiologist', 'ACTIVE', 'FULL_TIME', '2021-03-15', 16500.00, 'USD'),
        ('emp_sarah_chen', $1, 'EMP-002', 'Sarah', 'Chen', 'dr.chen@elovira.dev', 'dep_internal_med', 'Consultant Internist', 'ACTIVE', 'FULL_TIME', '2022-01-10', 14000.00, 'USD'),
        ('emp_rajesh_patel', $1, 'EMP-003', 'Rajesh', 'Patel', 'dr.patel@elovira.dev', 'dep_pediatrics', 'Consultant Pediatrician', 'ACTIVE', 'FULL_TIME', '2022-06-01', 13500.00, 'USD'),
        ('emp_emily_williams', $1, 'EMP-004', 'Emily', 'Williams', 'dr.williams@elovira.dev', 'dep_dermatology', 'Consultant Dermatologist', 'ACTIVE', 'FULL_TIME', '2023-02-15', 14200.00, 'USD'),
        ('emp_sarah_jenkins', $1, 'EMP-005', 'Sarah', 'Jenkins', 'nurse@elovira.dev', 'dep_nursing', 'Head Clinical Nurse', 'ACTIVE', 'FULL_TIME', '2020-08-20', 7800.00, 'USD'),
        ('emp_john_davis', $1, 'EMP-006', 'John', 'Davis', 'receptionist@elovira.dev', 'dep_administration', 'Chief Medical Receptionist', 'ACTIVE', 'FULL_TIME', '2021-11-01', 5200.00, 'USD'),
        ('emp_elena_rostova', $1, 'EMP-007', 'Elena', 'Rostova', 'pharmacy@elovira.dev', 'dep_pharmacy', 'Lead Clinical Pharmacist', 'ACTIVE', 'FULL_TIME', '2022-04-12', 8400.00, 'USD'),
        ('emp_robert_green', $1, 'EMP-008', 'Robert', 'Green', 'lab@elovira.dev', 'dep_pathology', 'Senior Diagnostic Technologist', 'ACTIVE', 'FULL_TIME', '2022-09-05', 7500.00, 'USD')
      ON CONFLICT (tenant_id, employee_number) DO NOTHING;
    `, [tenantId]);

    // 3. HR Shifts
    await client.query(`
      INSERT INTO hr_shifts (id, tenant_id, shift_name, start_time, end_time, grace_period_minutes)
      VALUES
        ('shift_morning', $1, 'Morning Shift', '08:00', '16:00', 15),
        ('shift_evening', $1, 'Evening Shift', '14:00', '22:00', 15),
        ('shift_night', $1, 'Night Shift', '22:00', '08:00', 15),
        ('shift_general', $1, 'General Clinical Shift', '09:00', '17:00', 15)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 4. HR Daily Attendance Records
    await client.query(`
      INSERT INTO hr_attendance (id, tenant_id, employee_id, attendance_date, status, in_time, out_time, shift_id, late_minutes)
      VALUES
        ('att_001', $1, 'emp_marcus_smith', CURRENT_DATE, 'PRESENT', CURRENT_DATE + TIME '08:55:00', NULL, 'shift_general', 0),
        ('att_002', $1, 'emp_sarah_chen', CURRENT_DATE, 'PRESENT', CURRENT_DATE + TIME '08:25:00', NULL, 'shift_morning', 0),
        ('att_003', $1, 'emp_sarah_jenkins', CURRENT_DATE, 'PRESENT', CURRENT_DATE + TIME '07:58:00', NULL, 'shift_morning', 0),
        ('att_004', $1, 'emp_john_davis', CURRENT_DATE, 'PRESENT', CURRENT_DATE + TIME '08:02:00', NULL, 'shift_morning', 0),
        ('att_005', $1, 'emp_elena_rostova', CURRENT_DATE, 'PRESENT', CURRENT_DATE + TIME '08:45:00', NULL, 'shift_general', 0),
        ('att_006', $1, 'emp_robert_green', CURRENT_DATE, 'LATE', CURRENT_DATE + TIME '09:20:00', NULL, 'shift_general', 20)
      ON CONFLICT (tenant_id, employee_id, attendance_date) DO NOTHING;
    `, [tenantId]);

    // 5. HR Leave Types
    await client.query(`
      INSERT INTO hr_leave_types (id, tenant_id, leave_type_name, max_days_per_year, is_unpaid)
      VALUES
        ('lt_annual', $1, 'Annual Privilege Leave', 21, false),
        ('lt_sick', $1, 'Medical / Sick Leave', 12, false),
        ('lt_casual', $1, 'Casual Emergency Leave', 10, false),
        ('lt_unpaid', $1, 'Unpaid Sabbatical', 30, true)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 6. HR Leave Allocations (Current Year)
    await client.query(`
      INSERT INTO hr_leave_allocations (id, tenant_id, employee_id, leave_type_id, year, total_days, used_days, remaining_days)
      VALUES
        ('la_smith_ann', $1, 'emp_marcus_smith', 'lt_annual', 2026, 21.00, 3.00, 18.00),
        ('la_smith_sick', $1, 'emp_marcus_smith', 'lt_sick', 2026, 12.00, 0.00, 12.00),
        ('la_chen_ann', $1, 'emp_sarah_chen', 'lt_annual', 2026, 21.00, 5.00, 16.00),
        ('la_jenkins_ann', $1, 'emp_sarah_jenkins', 'lt_annual', 2026, 21.00, 2.00, 19.00),
        ('la_davis_ann', $1, 'emp_john_davis', 'lt_annual', 2026, 21.00, 4.00, 17.00)
      ON CONFLICT (tenant_id, employee_id, leave_type_id, year) DO NOTHING;
    `, [tenantId]);

    // 7. HR Leave Applications
    await client.query(`
      INSERT INTO hr_leave_applications (id, tenant_id, employee_id, leave_type_id, start_date, end_date, total_days, status, reason, approved_by)
      VALUES
        ('lap_001', $1, 'emp_marcus_smith', 'lt_annual', CURRENT_DATE + INTERVAL '10 days', CURRENT_DATE + INTERVAL '14 days', 5.00, 'APPROVED', 'Attending International Cardiology Summit', 'admin@elovira.dev'),
        ('lap_002', $1, 'emp_john_davis', 'lt_casual', CURRENT_DATE + INTERVAL '3 days', CURRENT_DATE + INTERVAL '4 days', 2.00, 'PENDING', 'Family personal emergency', NULL)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 8. HR Salary Structures
    await client.query(`
      INSERT INTO hr_salary_structures (id, tenant_id, employee_id, base_salary, allowances, deductions, currency)
      VALUES
        ('sal_smith', $1, 'emp_marcus_smith', 16500.00, '[{"name": "Medical Allowance", "amount": 1200.00}, {"name": "Housing", "amount": 2500.00}]'::jsonb, '[{"name": "Tax", "amount": 4200.00}]'::jsonb, 'USD'),
        ('sal_chen', $1, 'emp_sarah_chen', 14000.00, '[{"name": "Medical Allowance", "amount": 1000.00}, {"name": "Housing", "amount": 2000.00}]'::jsonb, '[{"name": "Tax", "amount": 3500.00}]'::jsonb, 'USD'),
        ('sal_jenkins', $1, 'emp_sarah_jenkins', 7800.00, '[{"name": "Shift Allowance", "amount": 600.00}]'::jsonb, '[{"name": "Tax", "amount": 1400.00}]'::jsonb, 'USD'),
        ('sal_davis', $1, 'emp_john_davis', 5200.00, '[{"name": "Transport", "amount": 400.00}]'::jsonb, '[{"name": "Tax", "amount": 850.00}]'::jsonb, 'USD')
      ON CONFLICT (tenant_id, employee_id) DO NOTHING;
    `, [tenantId]);

    // 9. HR Payroll Entries (Recent Monthly Run)
    await client.query(`
      INSERT INTO hr_payroll_entries (id, tenant_id, period_start, period_end, posting_date, total_gross, total_deductions, total_net, currency, status, slips_count)
      VALUES
        ('pay_2026_02', $1, '2026-02-01', '2026-02-28', '2026-02-28', 87400.00, 18500.00, 68900.00, 'USD', 'SUBMITTED', 8)
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 10. HR Salary Slips
    await client.query(`
      INSERT INTO hr_salary_slips (id, tenant_id, payroll_entry_id, employee_id, period_start, period_end, base_salary, gross_pay, total_deductions, net_pay, status)
      VALUES
        ('slip_smith', $1, 'pay_2026_02', 'emp_marcus_smith', '2026-02-01', '2026-02-28', 16500.00, 20200.00, 4200.00, 16000.00, 'SUBMITTED'),
        ('slip_chen', $1, 'pay_2026_02', 'emp_sarah_chen', '2026-02-01', '2026-02-28', 14000.00, 17000.00, 3500.00, 13500.00, 'SUBMITTED'),
        ('slip_jenkins', $1, 'pay_2026_02', 'emp_sarah_jenkins', '2026-02-01', '2026-02-28', 7800.00, 8400.00, 1400.00, 7000.00, 'SUBMITTED'),
        ('slip_davis', $1, 'pay_2026_02', 'emp_john_davis', '2026-02-01', '2026-02-28', 5200.00, 5600.00, 850.00, 4750.00, 'SUBMITTED')
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 11. Clinical Fixed Assets & Medical Devices
    await client.query(`
      INSERT INTO ast_assets (id, tenant_id, asset_code, asset_name, category, purchase_date, purchase_cost, current_value, salvage_value, useful_life_months, status)
      VALUES
        ('ast_001', $1, 'AST-001', 'GE Healthcare LOGIQ E10 Ultrasound Scanner', 'MEDICAL_EQUIPMENT', '2023-04-10', 42000.00, 35000.00, 5000.00, 60, 'ACTIVE'),
        ('ast_002', $1, 'AST-002', 'Philips PageWriter TC70 12-Lead Diagnostic ECG', 'DIAGNOSTIC', '2023-08-15', 12500.00, 10200.00, 1500.00, 48, 'ACTIVE'),
        ('ast_003', $1, 'AST-003', 'Eppendorf 5810 R Clinical Refrigerated Centrifuge', 'LABORATORY', '2024-01-20', 8900.00, 7800.00, 1000.00, 60, 'ACTIVE'),
        ('ast_004', $1, 'AST-004', 'Mindray ePM 12M Patient Vital Signs Monitor', 'MONITORING', '2024-03-11', 5400.00, 4900.00, 800.00, 36, 'ACTIVE'),
        ('ast_005', $1, 'AST-005', 'Zoll AED Plus Automatic External Defibrillator', 'EMERGENCY', '2024-05-02', 3200.00, 2900.00, 500.00, 36, 'ACTIVE'),
        ('ast_006', $1, 'AST-006', 'Tuttnauer 3870EA Large Capacity Autoclave Sterilizer', 'STERILIZATION', '2023-11-28', 9800.00, 8500.00, 1200.00, 60, 'ACTIVE')
      ON CONFLICT (tenant_id, asset_code) DO NOTHING;
    `, [tenantId]);

    // 12. HIS Operational Expense Claims
    await client.query(`
      INSERT INTO his_expense_claims (id, tenant_id, claim_number, claimant_staff_id, claimant_name, department, cost_center, category, total_amount, currency, purpose, status, approved_by, approved_at, disbursed_by, disbursed_at)
      VALUES
        ('exp_001', $1, 'EXP-2026-0001', 'emp_sarah_jenkins', 'Sarah Jenkins', 'Nursing', 'CC-NURSE-01', 'CONSUMABLES', 1450.00, 'USD', 'Sterile surgical gloves, disposable syringes & PPE restocking', 'APPROVED', 'admin@elovira.dev', NOW() - INTERVAL '3 days', NULL, NULL),
        ('exp_002', $1, 'EXP-2026-0002', 'emp_robert_green', 'Robert Green', 'Laboratory', 'CC-LAB-01', 'LABORATORY', 820.00, 'USD', 'CBC calibration reagents & biochemistry test cartridges', 'DISBURSED', 'admin@elovira.dev', NOW() - INTERVAL '5 days', 'Elena Rostova', NOW() - INTERVAL '4 days'),
        ('exp_003', $1, 'EXP-2026-0003', 'emp_john_davis', 'John Davis', 'Administration', 'CC-ADMIN-01', 'FACILITIES', 360.00, 'USD', 'HVAC medical-grade HEPA air filters seasonal replacement', 'APPROVED', 'admin@elovira.dev', NOW() - INTERVAL '2 days', NULL, NULL),
        ('exp_004', $1, 'EXP-2026-0004', 'emp_elena_rostova', 'Elena Rostova', 'Pharmacy', 'CC-PHARM-01', 'PHARMACY', 215.00, 'USD', 'Vaccine refrigeration dual temperature monitoring sensors', 'DISBURSED', 'admin@elovira.dev', NOW() - INTERVAL '7 days', 'Elena Rostova', NOW() - INTERVAL '6 days'),
        ('exp_005', $1, 'EXP-2026-0005', 'emp_john_davis', 'John Davis', 'Administration', 'CC-ADMIN-01', 'OFFICE', 110.00, 'USD', 'Thermal printer paper rolls and patient appointment chart folders', 'SUBMITTED', NULL, NULL, NULL, NULL)
      ON CONFLICT (claim_number) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[OperationalSeeder] Successfully seeded enterprise operational & HRM data for tenant '${tenantId}'.`);
  }
}
