-- ============================================================================
-- Migration 035: Enterprise Hospital Information System (HIS) Operation Theatre
-- ============================================================================
-- Relational Schema for Module 11: Operation Theatre (OT) Management
-- Supporting Surgical Scheduling, WHO Checklist, Sponge Counts, and PACU Aldrete Recovery
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_surgical_cases (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  operating_room_id VARCHAR(64) NOT NULL,
  case_number VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  primary_surgeon_id VARCHAR(64) NOT NULL,
  primary_surgeon_name VARCHAR(255) NOT NULL,
  assistant_surgeon_name VARCHAR(255),
  anaesthesiologist_id VARCHAR(64) NOT NULL,
  anaesthesiologist_name VARCHAR(255) NOT NULL,
  scrub_nurse_name VARCHAR(255) NOT NULL,
  circulating_nurse_name VARCHAR(255) NOT NULL,
  procedure_name VARCHAR(255) NOT NULL,
  cpt_or_icd_code VARCHAR(64) NOT NULL,
  urgency VARCHAR(32) NOT NULL DEFAULT 'ELECTIVE',
  asa_class VARCHAR(32) NOT NULL DEFAULT 'ASA_II',
  scheduled_start_time TIMESTAMPTZ NOT NULL,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  estimated_blood_loss_ml INTEGER,
  urine_output_ml INTEGER,
  implants_json JSONB DEFAULT '[]'::jsonb,
  who_checklist_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sponge_counts_json JSONB,
  pacu_recovery_json JSONB,
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
  surgical_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_surgical_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_surgical_cases FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_surgical_cases
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_surg_tenant ON his_surgical_cases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_surg_patient ON his_surgical_cases(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_surg_room ON his_surgical_cases(tenant_id, operating_room_id);
CREATE INDEX IF NOT EXISTS idx_his_surg_status ON his_surgical_cases(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_surg_scheduled ON his_surgical_cases(tenant_id, scheduled_start_time);
