-- ============================================================================
-- Migration 032: Enterprise Hospital Information System (HIS) Nursing Station
-- ============================================================================
-- Supporting SBAR Handovers, eMAR Medication Logs, NANDA Care Plans, Worklists
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Nurse Shift SBAR Handover Reports
CREATE TABLE IF NOT EXISTS his_nurse_handovers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  ward_name VARCHAR(255) NOT NULL,
  shift_type VARCHAR(32) NOT NULL,
  shift_date DATE NOT NULL,
  departing_nurse_id VARCHAR(64) NOT NULL,
  departing_nurse_name VARCHAR(255) NOT NULL,
  incoming_nurse_id VARCHAR(64) NOT NULL,
  incoming_nurse_name VARCHAR(255) NOT NULL,
  handover_notes TEXT,
  patients_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_co_signed BOOLEAN NOT NULL DEFAULT FALSE,
  co_signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_nurse_handovers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_nurse_handovers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_nurse_handovers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_handovers_tenant ON his_nurse_handovers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_handovers_ward ON his_nurse_handovers(tenant_id, ward_id);
CREATE INDEX IF NOT EXISTS idx_his_handovers_date ON his_nurse_handovers(tenant_id, shift_date);

-- 2. eMAR Medication Administrations
CREATE TABLE IF NOT EXISTS his_medication_administrations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  order_id VARCHAR(64) NOT NULL,
  medication_code VARCHAR(64) NOT NULL,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(64) NOT NULL,
  route VARCHAR(64) NOT NULL,
  frequency VARCHAR(32) NOT NULL,
  scheduled_time TIMESTAMPTZ NOT NULL,
  administered_at TIMESTAMPTZ,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  administered_by_id VARCHAR(64),
  administered_by_name VARCHAR(255),
  witnessed_by_id VARCHAR(64),
  witnessed_by_name VARCHAR(255),
  reason_not_given TEXT,
  vitals_pre_check_json JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_medication_administrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_medication_administrations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_medication_administrations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_emar_tenant ON his_medication_administrations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_emar_patient ON his_medication_administrations(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_emar_scheduled ON his_medication_administrations(tenant_id, scheduled_time);
CREATE INDEX IF NOT EXISTS idx_his_emar_status ON his_medication_administrations(tenant_id, status);

-- 3. NANDA-I Care Plans
CREATE TABLE IF NOT EXISTS his_nursing_care_plans (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  care_plan_code VARCHAR(64) NOT NULL,
  nanda_diagnosis TEXT NOT NULL,
  noc_outcome TEXT NOT NULL,
  nic_interventions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_resolution_date DATE NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  nurse_coordinator_id VARCHAR(64) NOT NULL,
  nurse_coordinator_name VARCHAR(255) NOT NULL,
  evaluation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_nursing_care_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_nursing_care_plans FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_nursing_care_plans
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_careplans_tenant ON his_nursing_care_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_careplans_patient ON his_nursing_care_plans(tenant_id, patient_id);

-- 4. Nursing Worklist Tasks
CREATE TABLE IF NOT EXISTS his_nursing_tasks (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  bed_number VARCHAR(64) NOT NULL,
  ward_id VARCHAR(64) NOT NULL,
  task_type VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  priority VARCHAR(32) NOT NULL DEFAULT 'ROUTINE',
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  scheduled_time TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  completed_by_id VARCHAR(64),
  completed_by_name VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_nursing_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_nursing_tasks FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_nursing_tasks
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_tasks_tenant ON his_nursing_tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_tasks_ward ON his_nursing_tasks(tenant_id, ward_id);
CREATE INDEX IF NOT EXISTS idx_his_tasks_scheduled ON his_nursing_tasks(tenant_id, scheduled_time);
