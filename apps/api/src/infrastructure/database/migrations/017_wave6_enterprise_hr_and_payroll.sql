-- ============================================================================
-- Migration 017: Wave 6 Enterprise Human Resources & Payroll
-- Modules: Organization Hierarchy, Employees, Shifts, Attendance, Leaves, Payroll
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. HR: Departments & Org Hierarchy
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_departments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    department_name VARCHAR(255) NOT NULL,
    parent_department_id VARCHAR(64) REFERENCES hr_departments(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_departments_tenant ON hr_departments(tenant_id);

-- ----------------------------------------------------------------------------
-- 2. HR: Employee Master Records
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_employees (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    employee_number VARCHAR(128) NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    department_id VARCHAR(64) NOT NULL REFERENCES hr_departments(id),
    designation VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    employment_type VARCHAR(32) NOT NULL DEFAULT 'FULL_TIME',
    joining_date DATE NOT NULL,
    base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hr_emp_num UNIQUE (tenant_id, employee_number)
);

CREATE INDEX IF NOT EXISTS idx_hr_employees_tenant ON hr_employees(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hr_employees_status ON hr_employees(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 3. HR: Shift Definitions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_shifts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    shift_name VARCHAR(255) NOT NULL,
    start_time VARCHAR(16) NOT NULL,
    end_time VARCHAR(16) NOT NULL,
    grace_period_minutes INTEGER NOT NULL DEFAULT 15,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_shifts_tenant ON hr_shifts(tenant_id);

-- ----------------------------------------------------------------------------
-- 4. HR: Daily Attendance & Late Tracking
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_attendance (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL REFERENCES hr_employees(id),
    attendance_date DATE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PRESENT',
    in_time TIMESTAMPTZ,
    out_time TIMESTAMPTZ,
    shift_id VARCHAR(64) REFERENCES hr_shifts(id),
    late_minutes INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hr_emp_date UNIQUE (tenant_id, employee_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_hr_attendance_emp ON hr_attendance(employee_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_hr_attendance_tenant ON hr_attendance(tenant_id);

-- ----------------------------------------------------------------------------
-- 5. HR: Leave Types
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_leave_types (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    leave_type_name VARCHAR(255) NOT NULL,
    max_days_per_year INTEGER NOT NULL DEFAULT 20,
    is_unpaid BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_leave_types_tenant ON hr_leave_types(tenant_id);

-- ----------------------------------------------------------------------------
-- 6. HR: Annual Leave Allocations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_leave_allocations (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL REFERENCES hr_employees(id),
    leave_type_id VARCHAR(64) NOT NULL REFERENCES hr_leave_types(id),
    year INTEGER NOT NULL,
    total_days NUMERIC(6, 2) NOT NULL,
    used_days NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    remaining_days NUMERIC(6, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hr_leave_alloc UNIQUE (tenant_id, employee_id, leave_type_id, year)
);

CREATE INDEX IF NOT EXISTS idx_hr_leave_alloc_emp ON hr_leave_allocations(employee_id);

-- ----------------------------------------------------------------------------
-- 7. HR: Leave Applications & Approval Workflow
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_leave_applications (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL REFERENCES hr_employees(id),
    leave_type_id VARCHAR(64) NOT NULL REFERENCES hr_leave_types(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days NUMERIC(6, 2) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    reason TEXT,
    approved_by VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_leave_apps_emp ON hr_leave_applications(employee_id, status);

-- ----------------------------------------------------------------------------
-- 8. HR: Salary Structures
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_salary_structures (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL REFERENCES hr_employees(id),
    base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    allowances JSONB NOT NULL DEFAULT '[]',
    deductions JSONB NOT NULL DEFAULT '[]',
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hr_sal_struct UNIQUE (tenant_id, employee_id)
);

CREATE INDEX IF NOT EXISTS idx_hr_sal_struct_emp ON hr_salary_structures(employee_id);

-- ----------------------------------------------------------------------------
-- 9. HR: Monthly Payroll Entries (Batches)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_payroll_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    posting_date DATE NOT NULL,
    total_gross NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_deductions NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_net NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    slips_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_payroll_entries_tenant ON hr_payroll_entries(tenant_id);

-- ----------------------------------------------------------------------------
-- 10. HR: Individual Salary Slips
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_salary_slips (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    payroll_entry_id VARCHAR(64) REFERENCES hr_payroll_entries(id),
    employee_id VARCHAR(64) NOT NULL REFERENCES hr_employees(id),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    gross_pay NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    total_deductions NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    net_pay NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
    journal_entry_id VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hr_slips_entry ON hr_salary_slips(payroll_entry_id);
CREATE INDEX IF NOT EXISTS idx_hr_slips_emp ON hr_salary_slips(employee_id);

-- ----------------------------------------------------------------------------
-- Row-Level Security (RLS) Enforcement
-- ----------------------------------------------------------------------------
ALTER TABLE hr_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_departments FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_departments_tenant_isolation ON hr_departments;
CREATE POLICY hr_departments_tenant_isolation ON hr_departments
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_employees FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_employees_tenant_isolation ON hr_employees;
CREATE POLICY hr_employees_tenant_isolation ON hr_employees
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_shifts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_shifts_tenant_isolation ON hr_shifts;
CREATE POLICY hr_shifts_tenant_isolation ON hr_shifts
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_attendance FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_attendance_tenant_isolation ON hr_attendance;
CREATE POLICY hr_attendance_tenant_isolation ON hr_attendance
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_leave_types FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_leave_types_tenant_isolation ON hr_leave_types;
CREATE POLICY hr_leave_types_tenant_isolation ON hr_leave_types
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_leave_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_leave_allocations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_leave_allocations_tenant_isolation ON hr_leave_allocations;
CREATE POLICY hr_leave_allocations_tenant_isolation ON hr_leave_allocations
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_leave_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_leave_applications FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_leave_applications_tenant_isolation ON hr_leave_applications;
CREATE POLICY hr_leave_applications_tenant_isolation ON hr_leave_applications
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_salary_structures FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_salary_structures_tenant_isolation ON hr_salary_structures;
CREATE POLICY hr_salary_structures_tenant_isolation ON hr_salary_structures
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_payroll_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_payroll_entries FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_payroll_entries_tenant_isolation ON hr_payroll_entries;
CREATE POLICY hr_payroll_entries_tenant_isolation ON hr_payroll_entries
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE hr_salary_slips ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_salary_slips FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS hr_salary_slips_tenant_isolation ON hr_salary_slips;
CREATE POLICY hr_salary_slips_tenant_isolation ON hr_salary_slips
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
