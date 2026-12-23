-- Migration: 060_his_hrms.sql
-- Module 36: Healthcare Human Resource Management System (HRMS)
-- NABH HRM Compliance, Medical Council Credentials, Rosters & Biometric Attendance

CREATE TABLE IF NOT EXISTS his_staff_profiles (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  employee_code VARCHAR(64) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(64) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NOT NULL,
  qualification VARCHAR(255) NOT NULL,
  specialty VARCHAR(255),
  date_of_joining DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_staff_employee_code UNIQUE (tenant_id, employee_code)
);

CREATE TABLE IF NOT EXISTS his_staff_credentials (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  staff_id VARCHAR(64) NOT NULL REFERENCES his_staff_profiles(id) ON DELETE CASCADE,
  council_type VARCHAR(64) NOT NULL,
  registration_number VARCHAR(128) NOT NULL,
  valid_until DATE NOT NULL,
  bls_certified BOOLEAN NOT NULL DEFAULT false,
  bls_valid_until DATE,
  acls_certified BOOLEAN NOT NULL DEFAULT false,
  acls_valid_until DATE,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'PENDING',
  verified_by VARCHAR(64),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_duty_rosters (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  staff_id VARCHAR(64) NOT NULL REFERENCES his_staff_profiles(id) ON DELETE CASCADE,
  department_id VARCHAR(64) NOT NULL,
  shift_date DATE NOT NULL,
  shift_type VARCHAR(64) NOT NULL,
  start_time VARCHAR(16) NOT NULL,
  end_time VARCHAR(16) NOT NULL,
  ward_bed_count INT,
  assigned_patient_count INT,
  ratio_compliant BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_attendance_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  staff_id VARCHAR(64) NOT NULL REFERENCES his_staff_profiles(id) ON DELETE CASCADE,
  duty_date DATE NOT NULL,
  clock_in_time TIMESTAMPTZ NOT NULL,
  clock_out_time TIMESTAMPTZ,
  total_work_hours NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  overtime_hours NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  status VARCHAR(64) NOT NULL DEFAULT 'PRESENT',
  biometric_device_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_leave_requests (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  staff_id VARCHAR(64) NOT NULL REFERENCES his_staff_profiles(id) ON DELETE CASCADE,
  leave_type VARCHAR(64) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days NUMERIC(4, 1) NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(64) NOT NULL DEFAULT 'PENDING',
  approved_by VARCHAR(64),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS Enforcement
ALTER TABLE his_staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_staff_profiles FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_staff_profiles
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_staff_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_staff_credentials FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_staff_credentials
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_duty_rosters ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_duty_rosters FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_duty_rosters
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_attendance_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_attendance_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_leave_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_leave_requests
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
