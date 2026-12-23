-- ============================================================================
-- Migration 040: Enterprise Hospital Information System (HIS) RIS & PACS Gateway
-- ============================================================================
-- Relational Schema for Module 16: Radiology Information System (RIS) & PACS Metadata Gateway
-- Supporting Orders, Modality Worklists, DICOM Web Metadata, Radiologist Reports, and Addenda
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_radiology_orders (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  order_number VARCHAR(64) NOT NULL,
  accession_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  ordering_physician_id VARCHAR(64) NOT NULL,
  ordering_physician_name VARCHAR(255) NOT NULL,
  modality VARCHAR(32) NOT NULL,
  procedure_code VARCHAR(64) NOT NULL,
  procedure_name VARCHAR(255) NOT NULL,
  body_part_examined VARCHAR(64) NOT NULL,
  clinical_history TEXT NOT NULL,
  scheduled_time TIMESTAMPTZ,
  urgency VARCHAR(32) NOT NULL DEFAULT 'ROUTINE',
  status VARCHAR(32) NOT NULL DEFAULT 'ORDERED',
  dicom_study_json JSONB,
  report_json JSONB,
  addenda_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_radiology_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_radiology_orders FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_radiology_orders
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_rad_tenant ON his_radiology_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_rad_patient ON his_radiology_orders(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_rad_accession ON his_radiology_orders(tenant_id, accession_number);
CREATE INDEX IF NOT EXISTS idx_his_rad_status ON his_radiology_orders(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_rad_modality ON his_radiology_orders(tenant_id, modality);
