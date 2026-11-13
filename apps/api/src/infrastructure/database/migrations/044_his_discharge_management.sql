-- ============================================================================
-- Migration 044: Enterprise Hospital Information System (HIS) Discharge Management
-- ============================================================================
-- Relational Schema for Module 20: Inpatient Discharge & Interdisciplinary Clearances
-- Supporting Clearances (Pharmacy, Lab, Nursing, Billing), Summaries, and LAMA Protocols
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_inpatient_discharges (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  admission_id VARCHAR(64) NOT NULL UNIQUE,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  attending_physician_id VARCHAR(64) NOT NULL,
  attending_physician_name VARCHAR(255) NOT NULL,
  discharge_type VARCHAR(64) NOT NULL DEFAULT 'HOME_ROUTINE',
  status VARCHAR(32) NOT NULL DEFAULT 'INITIATED',
  clearances_json JSONB NOT NULL,
  summary_json JSONB,
  lama_reason_notes TEXT,
  lama_witness_name VARCHAR(255),
  discharged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_inpatient_discharges ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_inpatient_discharges FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_inpatient_discharges
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_disch_tenant ON his_inpatient_discharges(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_disch_admission ON his_inpatient_discharges(tenant_id, admission_id);
CREATE INDEX IF NOT EXISTS idx_his_disch_patient ON his_inpatient_discharges(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_disch_status ON his_inpatient_discharges(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_disch_type ON his_inpatient_discharges(tenant_id, discharge_type);
