-- Migration: 076_his_analytics.sql
-- Module 52: Advanced Healthcare & Operational Analytics

CREATE TABLE IF NOT EXISTS his_kpi_metrics (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  metric_type VARCHAR(64) NOT NULL,
  value NUMERIC(10, 2) NOT NULL,
  target_value NUMERIC(10, 2) NOT NULL,
  unit VARCHAR(32) NOT NULL,
  department_id VARCHAR(64),
  period VARCHAR(16) NOT NULL,
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_kpi_period UNIQUE (tenant_id, metric_type, period)
);

CREATE TABLE IF NOT EXISTS his_clinical_outcome_summaries (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  specialty VARCHAR(128) NOT NULL,
  total_admissions INT NOT NULL DEFAULT 0,
  total_discharges INT NOT NULL DEFAULT 0,
  readmission_rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  mortality_rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  snapshot_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_kpi_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_kpi_metrics FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_kpi_metrics
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_clinical_outcome_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_outcome_summaries FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_outcome_summaries
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
