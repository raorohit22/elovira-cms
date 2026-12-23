-- ============================================================================
-- Migration 038: Enterprise Hospital Information System (HIS) Pharmacy Management
-- ============================================================================
-- Relational Schema for Module 14: Pharmacy Management & Pharmacovigilance
-- Supporting Prescriptions, Verification, Controlled Substance Safe Logs
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Prescriptions
CREATE TABLE IF NOT EXISTS his_prescriptions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  prescription_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  prescriber_id VARCHAR(64) NOT NULL,
  prescriber_name VARCHAR(255) NOT NULL,
  prescription_type VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64),
  bed_number VARCHAR(64),
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING_VERIFICATION',
  verification_json JSONB,
  dispensed_by_id VARCHAR(64),
  dispensed_by_name VARCHAR(255),
  dispensed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_prescriptions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_prescriptions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_rx_tenant ON his_prescriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_rx_patient ON his_prescriptions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_rx_status ON his_prescriptions(tenant_id, status);

-- 2. Narcotic Controlled Substance Registers
CREATE TABLE IF NOT EXISTS his_narcotic_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  prescription_id VARCHAR(64) NOT NULL,
  drug_code VARCHAR(64) NOT NULL,
  drug_name VARCHAR(255) NOT NULL,
  batch_number VARCHAR(64) NOT NULL,
  quantity_dispensed NUMERIC(8,2) NOT NULL,
  quantity_remaining_in_safe NUMERIC(8,2) NOT NULL,
  pharmacist_id VARCHAR(64) NOT NULL,
  pharmacist_name VARCHAR(255) NOT NULL,
  witness_pharmacist_id VARCHAR(64) NOT NULL,
  witness_pharmacist_name VARCHAR(255) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_narcotic_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_narcotic_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_narcotic_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_narc_tenant ON his_narcotic_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_narc_drug ON his_narcotic_logs(tenant_id, drug_code);
