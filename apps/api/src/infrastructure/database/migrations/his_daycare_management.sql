-- ============================================================================
-- Migration 043: Enterprise Hospital Information System (HIS) Daycare Management
-- ============================================================================
-- Relational Schema for Module 19: Daycare Management & Ambulatory Short-Stay Units
-- Supporting Ambulatory Cases, Bay Allocations, PADSS Readiness Scoring, and Escorts
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_daycare_encounters (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  case_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  procedure_category VARCHAR(64) NOT NULL,
  procedure_description TEXT NOT NULL,
  attending_physician_id VARCHAR(64) NOT NULL,
  attending_physician_name VARCHAR(255) NOT NULL,
  bed_bay_number VARCHAR(32) NOT NULL,
  scheduled_start_time TIMESTAMPTZ NOT NULL,
  actual_check_in_time TIMESTAMPTZ,
  actual_discharge_time TIMESTAMPTZ,
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
  pre_op_vitals_json JSONB,
  padss_evaluation_json JSONB,
  escort_responsible_adult_name VARCHAR(255),
  escort_contact_phone VARCHAR(64),
  discharge_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_daycare_encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_daycare_encounters FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_daycare_encounters
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_dc_tenant ON his_daycare_encounters(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_dc_patient ON his_daycare_encounters(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_dc_case ON his_daycare_encounters(tenant_id, case_number);
CREATE INDEX IF NOT EXISTS idx_his_dc_status ON his_daycare_encounters(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_dc_scheduled ON his_daycare_encounters(tenant_id, scheduled_start_time);
