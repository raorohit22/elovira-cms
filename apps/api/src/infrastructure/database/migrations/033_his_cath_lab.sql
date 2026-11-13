-- ============================================================================
-- Migration 033: Enterprise Hospital Information System (HIS) Cath Lab
-- ============================================================================
-- Relational Schema for Module 09: Cath Lab & Interventional Cardiology
-- Supporting Angiography, PCI, Fluoroscopy Tracking, Stents, and Hemostasis
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Cath Lab Procedures (Diagnostic & Interventional)
CREATE TABLE IF NOT EXISTS his_cath_lab_procedures (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  lab_room_id VARCHAR(64) NOT NULL,
  procedure_code VARCHAR(64) NOT NULL,
  procedure_type VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  primary_operator_id VARCHAR(64) NOT NULL,
  primary_operator_name VARCHAR(255) NOT NULL,
  access_site VARCHAR(64) NOT NULL,
  sheath_size_french INTEGER NOT NULL DEFAULT 6,
  indication TEXT NOT NULL,
  contrast_agent VARCHAR(64) NOT NULL DEFAULT 'Visipaque 320',
  contrast_volume_ml NUMERIC(8,2) NOT NULL DEFAULT 0.0,
  fluoroscopy_time_seconds INTEGER NOT NULL DEFAULT 0,
  radiation_dose_dap_gy_cm2 NUMERIC(10,2) NOT NULL DEFAULT 0.0,
  timi_flow_initial VARCHAR(32) NOT NULL DEFAULT 'TIMI_0',
  timi_flow_final VARCHAR(32) NOT NULL DEFAULT 'TIMI_3',
  stents_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  hemostasis_json JSONB,
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
  scheduled_time TIMESTAMPTZ NOT NULL,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  findings_summary TEXT,
  complications TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_cath_lab_procedures ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_cath_lab_procedures FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_cath_lab_procedures
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_cath_tenant ON his_cath_lab_procedures(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_cath_patient ON his_cath_lab_procedures(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_cath_room ON his_cath_lab_procedures(tenant_id, lab_room_id);
CREATE INDEX IF NOT EXISTS idx_his_cath_status ON his_cath_lab_procedures(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_cath_type ON his_cath_lab_procedures(tenant_id, procedure_type);
