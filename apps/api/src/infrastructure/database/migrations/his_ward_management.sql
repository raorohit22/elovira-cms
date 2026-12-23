-- ============================================================================
-- Migration 034: Enterprise Hospital Information System (HIS) Ward Management
-- ============================================================================
-- Relational Schema for Module 10: Ward Management & Inpatient ADT
-- Supporting Admissions, Bed Transfers, Discharges, and Housekeeping Turnovers
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Inpatient Admissions
CREATE TABLE IF NOT EXISTS his_inpatient_admissions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  admission_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  ward_name VARCHAR(255) NOT NULL,
  bed_id VARCHAR(64) NOT NULL,
  bed_number VARCHAR(64) NOT NULL,
  admitting_doctor_id VARCHAR(64) NOT NULL,
  admitting_doctor_name VARCHAR(255) NOT NULL,
  admission_type VARCHAR(64) NOT NULL,
  diagnosis TEXT NOT NULL,
  admitted_at TIMESTAMPTZ NOT NULL,
  discharge_planned_at TIMESTAMPTZ,
  actual_discharged_at TIMESTAMPTZ,
  discharge_summary TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'ADMITTED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_inpatient_admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_inpatient_admissions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_inpatient_admissions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_admissions_tenant ON his_inpatient_admissions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_admissions_patient ON his_inpatient_admissions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_admissions_ward ON his_inpatient_admissions(tenant_id, ward_id);
CREATE INDEX IF NOT EXISTS idx_his_admissions_bed ON his_inpatient_admissions(tenant_id, bed_id);
CREATE INDEX IF NOT EXISTS idx_his_admissions_status ON his_inpatient_admissions(tenant_id, status);

-- 2. Bed Transfers
CREATE TABLE IF NOT EXISTS his_bed_transfers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  admission_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  from_ward_id VARCHAR(64) NOT NULL,
  from_ward_name VARCHAR(255) NOT NULL,
  from_bed_id VARCHAR(64) NOT NULL,
  from_bed_number VARCHAR(64) NOT NULL,
  to_ward_id VARCHAR(64) NOT NULL,
  to_ward_name VARCHAR(255) NOT NULL,
  to_bed_id VARCHAR(64) NOT NULL,
  to_bed_number VARCHAR(64) NOT NULL,
  transfer_reason TEXT NOT NULL,
  requested_by_id VARCHAR(64) NOT NULL,
  requested_by_name VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
  initiated_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_bed_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bed_transfers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_bed_transfers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_transfers_tenant ON his_bed_transfers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_transfers_admission ON his_bed_transfers(tenant_id, admission_id);
CREATE INDEX IF NOT EXISTS idx_his_transfers_patient ON his_bed_transfers(tenant_id, patient_id);

-- 3. Bed Housekeeping Turnovers
CREATE TABLE IF NOT EXISTS his_bed_turnovers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  ward_name VARCHAR(255) NOT NULL,
  bed_id VARCHAR(64) NOT NULL,
  bed_number VARCHAR(64) NOT NULL,
  cleaning_status VARCHAR(32) NOT NULL DEFAULT 'DIRTY',
  previous_patient_id VARCHAR(64),
  previous_patient_name VARCHAR(255),
  housekeeping_staff_id VARCHAR(64),
  housekeeping_staff_name VARCHAR(255),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  inspected_by_id VARCHAR(64),
  inspected_by_name VARCHAR(255),
  inspection_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_bed_turnovers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bed_turnovers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_bed_turnovers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_turnovers_tenant ON his_bed_turnovers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_turnovers_bed ON his_bed_turnovers(tenant_id, bed_id);
CREATE INDEX IF NOT EXISTS idx_his_turnovers_status ON his_bed_turnovers(tenant_id, cleaning_status);
