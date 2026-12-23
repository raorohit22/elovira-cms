-- Migration: 066_his_user_activity_tracking.sql
-- Module 41: Healthcare User Activity Tracking & Audit Trail
-- Immutable PHI Access Logs, Break-the-Glass Overrides, Session Tracking

CREATE TABLE IF NOT EXISTS his_user_activities (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  user_role VARCHAR(64) NOT NULL,
  category VARCHAR(32) NOT NULL,
  severity VARCHAR(32) NOT NULL DEFAULT 'INFO',
  action TEXT NOT NULL,
  resource_type VARCHAR(64) NOT NULL,
  resource_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64),
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT,
  branch_id VARCHAR(64) NOT NULL,
  department_id VARCHAR(64),
  before_state_json JSONB,
  after_state_json JSONB,
  is_break_the_glass BOOLEAN NOT NULL DEFAULT FALSE,
  override_justification TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_user_sessions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
  started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMPTZ,
  activity_count INT NOT NULL DEFAULT 0,
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT
);

-- Indexes for efficient audit queries
CREATE INDEX IF NOT EXISTS idx_activities_tenant_user ON his_user_activities(tenant_id, user_id);
CREATE INDEX IF NOT EXISTS idx_activities_tenant_patient ON his_user_activities(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_activities_category ON his_user_activities(tenant_id, category);
CREATE INDEX IF NOT EXISTS idx_activities_btg ON his_user_activities(tenant_id, is_break_the_glass) WHERE is_break_the_glass = TRUE;
CREATE INDEX IF NOT EXISTS idx_activities_created ON his_user_activities(created_at);

-- RLS Enforcement
ALTER TABLE his_user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_user_activities FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_user_activities
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_user_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_user_sessions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
