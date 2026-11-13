-- Migration: 067_his_role_based_access.sql
-- Module 43: Healthcare Role-Based Access Control & Break-Glass Protocol

CREATE TABLE IF NOT EXISTS his_role_definitions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  role_code VARCHAR(64) NOT NULL,
  role_name VARCHAR(128) NOT NULL,
  description TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_role_code_tenant UNIQUE (tenant_id, role_code)
);

CREATE TABLE IF NOT EXISTS his_user_role_assignments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(128) NOT NULL,
  role_code VARCHAR(64) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  valid_to TIMESTAMPTZ,
  assigned_by VARCHAR(64) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_break_glass_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(128) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  reason TEXT NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  emergency_code VARCHAR(64) NOT NULL,
  activated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  reviewed_by VARCHAR(64),
  review_notes TEXT
);

-- RLS
ALTER TABLE his_role_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_role_definitions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_role_definitions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_user_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_user_role_assignments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_user_role_assignments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_break_glass_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_break_glass_events FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_break_glass_events
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
