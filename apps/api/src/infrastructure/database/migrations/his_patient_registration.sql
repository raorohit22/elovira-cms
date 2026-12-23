-- ============================================================================
-- Migration 046: Enterprise Hospital Information System (HIS) Patient Registration & MPI
-- ============================================================================
-- Relational Schema for Module 22: Patient Registration & Master Patient Index (MPI)
-- Supporting Enterprise Master Patient Index, Emergency Trauma (John/Jane Doe), and Merge Logs
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_master_patient_index (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  mrn VARCHAR(64) NOT NULL UNIQUE,
  national_id VARCHAR(64),
  is_unidentified_emergency_patient BOOLEAN NOT NULL DEFAULT FALSE,
  emergency_alias VARCHAR(128),
  first_name VARCHAR(128) NOT NULL,
  last_name VARCHAR(128) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(16) NOT NULL,
  blood_group VARCHAR(16),
  primary_phone VARCHAR(64) NOT NULL,
  email VARCHAR(128),
  address_json JSONB NOT NULL,
  emergency_contact_json JSONB,
  preferred_language VARCHAR(32) NOT NULL DEFAULT 'en',
  registration_status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  merged_into_patient_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_master_patient_index ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_master_patient_index FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_master_patient_index
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_mpi_tenant ON his_master_patient_index(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_mpi_mrn ON his_master_patient_index(tenant_id, mrn);
CREATE INDEX IF NOT EXISTS idx_his_mpi_national_id ON his_master_patient_index(tenant_id, national_id);
CREATE INDEX IF NOT EXISTS idx_his_mpi_phone ON his_master_patient_index(tenant_id, primary_phone);
CREATE INDEX IF NOT EXISTS idx_his_mpi_fullname ON his_master_patient_index(tenant_id, full_name);

CREATE TABLE IF NOT EXISTS his_patient_merge_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  source_patient_id VARCHAR(64) NOT NULL,
  target_patient_id VARCHAR(64) NOT NULL,
  reason TEXT NOT NULL,
  merged_by_staff_id VARCHAR(64) NOT NULL,
  merged_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_patient_merge_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_merge_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_merge_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_merge_tenant ON his_patient_merge_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_merge_source ON his_patient_merge_logs(tenant_id, source_patient_id);
CREATE INDEX IF NOT EXISTS idx_his_merge_target ON his_patient_merge_logs(tenant_id, target_patient_id);
