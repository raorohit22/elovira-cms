-- ============================================================================
-- Migration 025: Enterprise Hospital Information System (HIS) Relational Schema
-- ============================================================================
-- Foundation Schema & Module 01 Dashboard Relational Structures
-- Supporting all 8 Healthcare Roles, Wards, Beds, Admissions & Live Critical Alerts
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Hospital Branches & Campuses
CREATE TABLE IF NOT EXISTS his_branches (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  hospital_type VARCHAR(64) NOT NULL DEFAULT 'MULTISPECIALTY',
  accreditation_level VARCHAR(64) DEFAULT 'JCI_NABH',
  total_bed_capacity INTEGER NOT NULL DEFAULT 0,
  contact_number VARCHAR(32) NOT NULL,
  address_json JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_branches_code UNIQUE (tenant_id, code)
);

ALTER TABLE his_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_branches FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_branches
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_branches_tenant ON his_branches(tenant_id);

-- 2. Hospital Departments (Clinical, Surgical, Diagnostics, Admin)
CREATE TABLE IF NOT EXISTS his_departments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  department_type VARCHAR(32) NOT NULL,
  head_of_department_id VARCHAR(64),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_departments_code UNIQUE (tenant_id, branch_id, code)
);

ALTER TABLE his_departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_departments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_departments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_departments_tenant ON his_departments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_departments_branch ON his_departments(tenant_id, branch_id);

-- 3. Inpatient Wards & Units
CREATE TABLE IF NOT EXISTS his_wards (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(255) NOT NULL,
  ward_type VARCHAR(32) NOT NULL,
  floor_number INTEGER NOT NULL DEFAULT 1,
  total_beds INTEGER NOT NULL DEFAULT 0,
  occupied_beds INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_wards_code UNIQUE (tenant_id, branch_id, code)
);

ALTER TABLE his_wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_wards FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_wards
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_wards_tenant ON his_wards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_wards_branch ON his_wards(tenant_id, branch_id);

-- 4. Hospital Beds & Real-Time Status
CREATE TABLE IF NOT EXISTS his_beds (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL REFERENCES his_wards(id) ON DELETE RESTRICT,
  bed_number VARCHAR(32) NOT NULL,
  bed_type VARCHAR(32) NOT NULL DEFAULT 'GENERAL_WARD',
  status VARCHAR(32) NOT NULL DEFAULT 'AVAILABLE',
  current_admission_id VARCHAR(64),
  current_patient_id VARCHAR(64),
  daily_rate NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  features_json JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_beds_number UNIQUE (tenant_id, ward_id, bed_number)
);

ALTER TABLE his_beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_beds FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_beds
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_beds_tenant ON his_beds(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_beds_ward ON his_beds(tenant_id, ward_id);
CREATE INDEX IF NOT EXISTS idx_his_beds_status ON his_beds(tenant_id, status);

-- 5. Critical Alerts & Governance Notifications
CREATE TABLE IF NOT EXISTS his_critical_alerts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(16) NOT NULL DEFAULT 'WARNING',
  category VARCHAR(32) NOT NULL DEFAULT 'CLINICAL',
  target_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  patient_id VARCHAR(64),
  patient_name VARCHAR(255),
  mrn VARCHAR(64),
  location VARCHAR(128),
  is_acknowledged BOOLEAN NOT NULL DEFAULT false,
  acknowledged_by VARCHAR(64),
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_critical_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_critical_alerts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_critical_alerts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_critical_alerts_tenant ON his_critical_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_critical_alerts_branch ON his_critical_alerts(tenant_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_his_critical_alerts_unack ON his_critical_alerts(tenant_id, is_acknowledged);

-- 6. User Dashboard Layout Preferences
CREATE TABLE IF NOT EXISTS his_dashboard_configs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_type VARCHAR(32) NOT NULL,
  layout_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_dash_config UNIQUE (tenant_id, user_id, user_type)
);

ALTER TABLE his_dashboard_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_dashboard_configs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_dashboard_configs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_dash_configs_tenant ON his_dashboard_configs(tenant_id, user_id);
