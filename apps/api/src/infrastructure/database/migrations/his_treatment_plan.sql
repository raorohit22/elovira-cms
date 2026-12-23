-- ============================================================================
-- Migration 045: Enterprise Hospital Information System (HIS) Treatment Plan Management
-- ============================================================================
-- Relational Schema for Module 21: Treatment Plan & Multidisciplinary Clinical Pathways
-- Supporting Pathways, Phased Progressions, SMART Goals, and MDT Reviews
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_clinical_treatment_plans (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  plan_title VARCHAR(255) NOT NULL,
  pathway_category VARCHAR(64) NOT NULL,
  lead_clinician_id VARCHAR(64) NOT NULL,
  lead_clinician_name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  target_completion_date DATE NOT NULL,
  actual_completion_date TIMESTAMPTZ,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  goals_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  phases_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  mdt_team_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  clinical_reviews_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  completion_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_clinical_treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_treatment_plans FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_treatment_plans
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_tx_tenant ON his_clinical_treatment_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_tx_patient ON his_clinical_treatment_plans(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_tx_category ON his_clinical_treatment_plans(tenant_id, pathway_category);
CREATE INDEX IF NOT EXISTS idx_his_tx_status ON his_clinical_treatment_plans(tenant_id, status);
