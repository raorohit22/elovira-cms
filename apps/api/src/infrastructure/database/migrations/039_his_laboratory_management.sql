-- ============================================================================
-- Migration 039: Enterprise Hospital Information System (HIS) Laboratory Management
-- ============================================================================
-- Relational Schema for Module 15: Laboratory Information System (LIS)
-- Supporting Orders, Specimen Accessioning, Quantitative Analytes, Panic Alerts
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_lab_orders (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  order_number VARCHAR(64) NOT NULL,
  accession_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  ordering_doctor_id VARCHAR(64) NOT NULL,
  ordering_doctor_name VARCHAR(255) NOT NULL,
  test_panel_code VARCHAR(64) NOT NULL,
  test_panel_name VARCHAR(255) NOT NULL,
  specimen_type VARCHAR(64) NOT NULL,
  clinical_indication TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ORDERED',
  specimen_collected_at TIMESTAMPTZ,
  collector_name VARCHAR(255),
  received_in_lab_at TIMESTAMPTZ,
  results_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_critical_panic BOOLEAN NOT NULL DEFAULT FALSE,
  panic_readback_json JSONB,
  technician_id VARCHAR(64),
  technician_name VARCHAR(255),
  pathologist_id VARCHAR(64),
  pathologist_name VARCHAR(255),
  pathologist_notes TEXT,
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_lab_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_lab_orders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_lab_orders
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_lab_tenant ON his_lab_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_lab_patient ON his_lab_orders(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_lab_accession ON his_lab_orders(tenant_id, accession_number);
CREATE INDEX IF NOT EXISTS idx_his_lab_status ON his_lab_orders(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_lab_panic ON his_lab_orders(tenant_id, is_critical_panic);
