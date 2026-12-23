-- ============================================================================
-- Migration 030: Enterprise Hospital Information System (HIS) Clinical Insights
-- ============================================================================
-- Relational Schema for Module 06: Clinical Insight, CDSS & Quality Governance
-- Supporting qSOFA Sepsis, LACE Readmissions, Safety Warnings & Quality Indicators
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Clinical Insights & Decision Support Signals
CREATE TABLE IF NOT EXISTS his_clinical_insights (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  insight_type VARCHAR(64) NOT NULL,
  severity VARCHAR(32) NOT NULL DEFAULT 'WARNING',
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  evidence_data_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  recommended_action TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  override_reason TEXT,
  acknowledged_by VARCHAR(64),
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_clinical_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_insights FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_insights
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_insights_tenant ON his_clinical_insights(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_insights_patient ON his_clinical_insights(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_insights_encounter ON his_clinical_insights(tenant_id, encounter_id);
CREATE INDEX IF NOT EXISTS idx_his_insights_type ON his_clinical_insights(tenant_id, insight_type);
CREATE INDEX IF NOT EXISTS idx_his_insights_severity ON his_clinical_insights(tenant_id, severity);
CREATE INDEX IF NOT EXISTS idx_his_insights_status ON his_clinical_insights(tenant_id, status);

-- 2. Hospital Clinical Quality Benchmarks & Indicators
CREATE TABLE IF NOT EXISTS his_clinical_quality_benchmarks (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  specialty VARCHAR(128) NOT NULL,
  metric_code VARCHAR(64) NOT NULL,
  metric_name VARCHAR(255) NOT NULL,
  target_value NUMERIC(8, 2) NOT NULL,
  actual_value NUMERIC(8, 2) NOT NULL,
  unit VARCHAR(32) NOT NULL DEFAULT '%',
  compliance_status VARCHAR(32) NOT NULL DEFAULT 'COMPLIANT',
  period_label VARCHAR(64) NOT NULL,
  created_year_month VARCHAR(16) NOT NULL,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_clinical_quality_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_quality_benchmarks FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_quality_benchmarks
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_benchmarks_tenant ON his_clinical_quality_benchmarks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_benchmarks_specialty ON his_clinical_quality_benchmarks(tenant_id, specialty);
CREATE INDEX IF NOT EXISTS idx_his_benchmarks_metric ON his_clinical_quality_benchmarks(tenant_id, metric_code);
CREATE INDEX IF NOT EXISTS idx_his_benchmarks_status ON his_clinical_quality_benchmarks(tenant_id, compliance_status);
