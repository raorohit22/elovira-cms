-- ============================================================================
-- Migration 059: Enterprise Hospital Information System (HIS)
-- Module 35: Clinical Reporting & Statistical Audits (NABH 5th Edition / JCI)
-- ============================================================================
-- Description:
-- Establishes monthly hospital clinical quality KPIs (ALOS, BOR, HAI, SSI),
-- Patient Safety Sentinel Events, Adverse Drug Reactions (ADR), and RCA / CAPA.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Monthly Clinical Quality Indicator Snapshots
CREATE TABLE IF NOT EXISTS his_clinical_indicator_snapshots (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  period_month INT NOT NULL,
  period_year INT NOT NULL,
  total_admissions INT NOT NULL DEFAULT 0,
  total_discharges INT NOT NULL DEFAULT 0,
  total_surgeries INT NOT NULL DEFAULT 0,
  average_length_of_stay NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  bed_occupancy_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  hospital_acquired_infection_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  surgical_site_infection_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  inpatient_mortality_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  readmission_rate_30_days NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  patient_fall_count INT NOT NULL DEFAULT 0,
  medication_error_count INT NOT NULL DEFAULT 0,
  hand_hygiene_compliance_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
  recorded_by VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_his_indicators_period UNIQUE (tenant_id, period_month, period_year)
);

CREATE INDEX IF NOT EXISTS idx_his_ind_period
  ON his_clinical_indicator_snapshots(tenant_id, period_year, period_month);

ALTER TABLE his_clinical_indicator_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_indicator_snapshots FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_clinical_indicator_snapshots
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. Clinical Safety Incidents, Sentinel Events & ADRs
CREATE TABLE IF NOT EXISTS his_clinical_incidents (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  incident_type VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64),
  severity VARCHAR(32) NOT NULL DEFAULT 'MEDIUM',
  description TEXT NOT NULL,
  root_cause_analysis TEXT,
  corrective_action_plan TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'REPORTED',
  reported_by VARCHAR(128) NOT NULL,
  resolved_by VARCHAR(128),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_incidents_tenant_type
  ON his_clinical_incidents(tenant_id, incident_type);

ALTER TABLE his_clinical_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_incidents FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_clinical_incidents
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
