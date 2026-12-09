/**
 * @fileoverview Operational, HRM & Assets Master Data Seeder
 * @module infrastructure/database/operational-seeder.service
 * @description
 * Seeds enterprise-grade HRM, asset, and operational expense data into PostgreSQL:
 * - Clinic departments and organizational hierarchy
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
      INSERT INTO hr_departments (id, tenant_id, department_name, parent_department_id, description, status)
      VALUES
        ('dep_cardiology', $1, 'Cardiology', NULL, 'Diagnostic & interventional cardiovascular outpatient unit', 'Active'),
        ('dep_internal_med', $1, 'Internal Medicine', NULL, 'Adult preventive care and chronic condition clinic', 'Active'),
        ('dep_pediatrics', $1, 'Pediatrics', NULL, 'Infant, child, and adolescent outpatient wellness center', 'Active'),
        ('dep_dermatology', $1, 'Dermatology', NULL, 'Clinical skin diagnostics and allergy testing department', 'Active'),
        ('dep_pathology', $1, 'Pathology & Diagnostic Laboratory', NULL, 'Automated hematology, biochemistry, and microbiology lab', 'Active'),
        ('dep_pharmacy', $1, 'Clinical Pharmacy', NULL, 'In-house medication dispensing and cold-chain supply store', 'Active'),
        ('dep_nursing', $1, 'Inpatient & Outpatient Nursing', NULL, 'Triage vitals capture and acute outpatient nursing support', 'Active'),
        ('dep_administration', $1, 'Clinic Administration', NULL, 'Front-desk scheduling, billing, and health records administration', 'Active')
      ON CONFLICT (id) DO UPDATE SET description = EXCLUDED.description, status = EXCLUDED.status;
    `, [tenantId]);

    // 2. HR Employee Master Records
    await client.query(`
      INSERT INTO hr_employees (id, tenant_id, employee_number, first_name, last_name, email, phone, department_id, designation, role_name, staff_type, gender, blood_group, status, employment_type, joining_date, base_salary, currency, country, city)
      VALUES
        ('emp_marcus_smith', $1, 'EMP-001', 'Marcus', 'Smith', 'dr.smith@elovira.dev', '+1 555 201 8801', 'dep_cardiology', 'Senior Consultant Cardiologist', 'Doctor', 'Permanent', 'Male', 'O+', 'ACTIVE', 'FULL_TIME', '2021-03-15', 16500.00, 'USD', 'USA', 'New York City'),
        ('emp_sarah_chen', $1, 'EMP-002', 'Sarah', 'Chen', 'dr.chen@elovira.dev', '+1 555 201 8802', 'dep_internal_med', 'Consultant Internist', 'Doctor', 'Permanent', 'Female', 'A+', 'ACTIVE', 'FULL_TIME', '2022-01-10', 14000.00, 'USD', 'USA', 'New York City'),
        ('emp_rajesh_patel', $1, 'EMP-003', 'Rajesh', 'Patel', 'dr.patel@elovira.dev', '+1 555 201 8803', 'dep_pediatrics', 'Consultant Pediatrician', 'Doctor', 'Permanent', 'Male', 'B+', 'ACTIVE', 'FULL_TIME', '2022-06-01', 13500.00, 'USD', 'USA', 'New York City'),
        ('emp_emily_williams', $1, 'EMP-004', 'Emily', 'Williams', 'dr.williams@elovira.dev', '+1 555 201 8804', 'dep_dermatology', 'Consultant Dermatologist', 'Doctor', 'Permanent', 'Female', 'AB+', 'ACTIVE', 'FULL_TIME', '2023-02-15', 14200.00, 'USD', 'USA', 'New York City'),
        ('emp_sarah_jenkins', $1, 'EMP-005', 'Sarah', 'Jenkins', 'nurse.sarah@elovira.dev', '+1 555 201 8805', 'dep_nursing', 'Head Clinical Nurse', 'Nurse (RN)', 'Permanent', 'Female', 'O-', 'ACTIVE', 'FULL_TIME', '2020-08-20', 7800.00, 'USD', 'USA', 'New York City'),
        ('emp_john_davis', $1, 'EMP-006', 'John', 'Davis', 'receptionist@elovira.dev', '+1 555 201 8806', 'dep_administration', 'Chief Medical Receptionist', 'Reception', 'Permanent', 'Male', 'A-', 'ACTIVE', 'FULL_TIME', '2021-11-01', 5200.00, 'USD', 'USA', 'New York City'),
        ('emp_elena_rostova', $1, 'EMP-007', 'Elena', 'Rostova', 'pharmacist@elovira.dev', '+1 555 201 8807', 'dep_pharmacy', 'Lead Clinical Pharmacist', 'Pharmacy', 'Permanent', 'Female', 'B-', 'ACTIVE', 'FULL_TIME', '2022-04-12', 8400.00, 'USD', 'USA', 'New York City'),
        ('emp_robert_green', $1, 'EMP-008', 'Arjun', 'Mehta', 'labtech@elovira.dev', '+1 555 201 8808', 'dep_pathology', 'Senior Diagnostic Technologist', 'Technician', 'Permanent', 'Male', 'O+', 'ACTIVE', 'FULL_TIME', '2022-09-05', 7500.00, 'USD', 'USA', 'New York City')
      ON CONFLICT (tenant_id, employee_number) DO UPDATE SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name, email = EXCLUDED.email, phone = EXCLUDED.phone, role_name = EXCLUDED.role_name, blood_group = EXCLUDED.blood_group, country = EXCLUDED.country;
    `, [tenantId]);

    // 2b. HR Designations & Official Holidays
    await client.query(`
      INSERT INTO hr_designations (id, tenant_id, name, department, staff_type, description, status)
      VALUES
        ('des_nurse', $1, 'Nurse', 'Nursing', 'Staff', 'Provides direct patient care, triage vitals, and bedside clinical support.', 'Active'),
        ('des_pharmacist', $1, 'Pharmacist', 'Pharmacy', 'Staff', 'Dispenses prescribed medications and manages cold-chain pharmacy batches.', 'Active'),
        ('des_receptionist', $1, 'Receptionist', 'Administration', 'Staff', 'Manages front-desk patient intake, scheduling, and OPD queue check-in.', 'Active'),
        ('des_lab_tech', $1, 'Diagnostic Technologist', 'Laboratory', 'Staff', 'Operates clinical pathology analyzers and verifies specimen assays.', 'Active'),
        ('des_cardiologist', $1, 'Senior Consultant Cardiologist', 'Cardiology', 'Doctor', 'Leads cardiovascular clinics, ECG interpretations, and preventive heart care.', 'Active'),
        ('des_internist', $1, 'Consultant Internist', 'Internal Medicine', 'Doctor', 'Manages adult primary care, metabolic disorders, and diabetes clinics.', 'Active')
      ON CONFLICT (tenant_id, name) DO NOTHING;
    `, [tenantId]);

    await client.query(`
      INSERT INTO hr_holidays (id, tenant_id, name, holiday_date, day_of_week, description, status)
      VALUES
        ('hol_01', $1, 'New Year''s Day', '2026-01-01', 'Thursday', 'Official public holiday for new calendar year.', 'Active'),
        ('hol_02', $1, 'Martin Luther King Jr. Day', '2026-01-19', 'Monday', 'Federal civic holiday; reduced outpatient urgent hours.', 'Active'),
        ('hol_03', $1, 'Memorial Day', '2026-05-25', 'Monday', 'Observed national holiday honoring service personnel.', 'Active'),
        ('hol_04', $1, 'Independence Day', '2026-07-04', 'Saturday', 'National holiday — emergency walk-in coverage only.', 'Active'),
        ('hol_05', $1, 'Labor Day', '2026-09-07', 'Monday', 'Observed public holiday honoring workforce safety.', 'Active'),
        ('hol_06', $1, 'Thanksgiving Day', '2026-11-26', 'Thursday', 'Scheduled annual clinic holiday.', 'Active'),
        ('hol_07', $1, 'Christmas Day', '2026-12-25', 'Friday', 'Scheduled winter clinic closure.', 'Active')
      ON CONFLICT (id) DO NOTHING;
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
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    // 5. HR Leave Types
    await client.query(`
      INSERT INTO hr_leave_types (id, tenant_id, leave_type_name, max_days_per_year, is_unpaid, description, status)
      VALUES
        ('lt_annual', $1, 'Annual Privilege Leave', 21, false, 'Annual paid vacation entitlement for permanent clinic personnel', 'Active'),
        ('lt_sick', $1, 'Medical / Sick Leave', 12, false, 'Paid medical recovery and health leave with clinical note', 'Active'),
        ('lt_casual', $1, 'Casual Emergency Leave', 10, false, 'Short-notice personal or urgent family absence leave', 'Active'),
        ('lt_unpaid', $1, 'Unpaid Sabbatical', 30, true, 'Extended academic fellowship or personal unpaid sabbatical', 'Active')
      ON CONFLICT (id) DO UPDATE SET description = EXCLUDED.description, status = EXCLUDED.status;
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
      ON CONFLICT (id) DO NOTHING;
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
      ON CONFLICT (id) DO NOTHING;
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
      INSERT INTO ast_assets (id, tenant_id, asset_code, asset_name, category, purchase_date, purchase_cost, current_value, salvage_value, useful_life_months, status, assignee_user_id, assignee_name, assignee_email, purchase_from, manufacturer, model, serial_number, supplier, asset_condition, warranty, warranty_end, description, approval_status)
      VALUES
        ('ast_001', $1, 'AST-001', 'GE Healthcare LOGIQ E10 Ultrasound Scanner', 'MEDICAL_EQUIPMENT', '2023-04-10', 42000.00, 35000.00, 5000.00, 60, 'ACTIVE', 'emp_marcus_smith', 'Marcus Smith', 'dr.smith@elovira.dev', 'GE Healthcare MedTech', 'GE Healthcare', 'LOGIQ E10', 'GE-LGQ-88241', 'MediCore Diagnostics Inc', 'Excellent', '5 Years', '2028-04-10', 'High-resolution cardiac and vascular ultrasound diagnostics suite.', 'Approved'),
        ('ast_002', $1, 'AST-002', 'Philips PageWriter TC70 12-Lead Diagnostic ECG', 'DIAGNOSTIC', '2023-08-15', 12500.00, 10200.00, 1500.00, 48, 'ACTIVE', 'emp_sarah_jenkins', 'Sarah Jenkins', 'nurse.sarah@elovira.dev', 'Philips Medical Systems', 'Philips', 'PageWriter TC70', 'PH-ECG-77412', 'Global BioTech Supplies Ltd', 'Good', '3 Years', '2026-08-15', '12-lead digital electrocardiograph with EMR PDF export.', 'Approved'),
        ('ast_003', $1, 'AST-003', 'Eppendorf 5810 R Clinical Refrigerated Centrifuge', 'LABORATORY', '2024-01-20', 8900.00, 7800.00, 1000.00, 60, 'ACTIVE', 'emp_robert_green', 'Arjun Mehta', 'labtech@elovira.dev', 'Eppendorf North America', 'Eppendorf', '5810 R', 'EP-5810-9910', 'MediCore Diagnostics Inc', 'Excellent', '5 Years', '2029-01-20', 'Temperature-controlled laboratory sample separation unit.', 'Approved'),
        ('ast_004', $1, 'AST-004', 'Mindray ePM 12M Patient Vital Signs Monitor', 'MONITORING', '2024-03-11', 5400.00, 4900.00, 800.00, 36, 'ACTIVE', 'emp_sarah_jenkins', 'Sarah Jenkins', 'nurse.sarah@elovira.dev', 'Mindray Medical', 'Mindray', 'ePM 12M', 'MR-EPM-33021', 'Global BioTech Supplies Ltd', 'Good', '3 Years', '2027-03-11', 'Multi-parameter bedside SpO2, NIBP, ECG and temperature monitor.', 'Approved'),
        ('ast_005', $1, 'AST-005', 'Zoll AED Plus Automatic External Defibrillator', 'EMERGENCY', '2024-05-02', 3200.00, 2900.00, 500.00, 36, 'ACTIVE', 'emp_john_davis', 'John Davis', 'receptionist@elovira.dev', 'Zoll Medical Corp', 'Zoll', 'AED Plus', 'ZL-AED-10442', 'Global BioTech Supplies Ltd', 'Excellent', '5 Years', '2029-05-02', 'Front lobby rapid cardiac response defibrillation unit.', 'Pending'),
        ('ast_006', $1, 'AST-006', 'Tuttnauer 3870EA Large Capacity Autoclave Sterilizer', 'STERILIZATION', '2023-11-28', 9800.00, 8500.00, 1200.00, 60, 'ACTIVE', 'emp_elena_rostova', 'Elena Rostova', 'pharmacist@elovira.dev', 'Tuttnauer USA', 'Tuttnauer', '3870EA', 'TT-3870-6671', 'MediCore Diagnostics Inc', 'Good', '4 Years', '2027-11-28', 'Automated microprocessor surgical and clinical sterilization autoclave.', 'Approved')
      ON CONFLICT (id) DO UPDATE SET assignee_name = EXCLUDED.assignee_name, manufacturer = EXCLUDED.manufacturer, model = EXCLUDED.model, serial_number = EXCLUDED.serial_number, approval_status = EXCLUDED.approval_status;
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
      ON CONFLICT (id) DO NOTHING;
    `, [tenantId]);

    this.logger.log(`[OperationalSeeder] Successfully seeded enterprise operational & HRM data for tenant '${tenantId}'.`);
  }
}
