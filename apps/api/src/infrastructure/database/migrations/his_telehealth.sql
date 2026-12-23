-- ============================================================================
-- Migration 026: Enterprise Hospital Information System (HIS) Telehealth Module
-- ============================================================================
-- Relational Schema for Module 02: Tele-Health & Remote Consultations
-- WebRTC Sessions, Multi-party Participants, Digital SOAP Notes & Electronic Prescriptions
--
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

-- 1. Telehealth Sessions & WebRTC Metadata
CREATE TABLE IF NOT EXISTS his_telehealth_sessions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL REFERENCES his_branches(id) ON DELETE RESTRICT,
  session_code VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  practitioner_id VARCHAR(64) NOT NULL,
  practitioner_name VARCHAR(255) NOT NULL,
  specialty VARCHAR(128) NOT NULL,
  appointment_id VARCHAR(64),
  encounter_id VARCHAR(64),
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
  scheduled_start_time TIMESTAMPTZ NOT NULL,
  scheduled_end_time TIMESTAMPTZ NOT NULL,
  actual_start_time TIMESTAMPTZ,
  actual_end_time TIMESTAMPTZ,
  duration_seconds INTEGER,
  room_id VARCHAR(128) NOT NULL,
  meeting_link VARCHAR(512) NOT NULL,
  passcode VARCHAR(32),
  recording_enabled BOOLEAN NOT NULL DEFAULT false,
  recording_url VARCHAR(512),
  patient_consent_obtained BOOLEAN NOT NULL DEFAULT true,
  consent_timestamp TIMESTAMPTZ,
  cancellation_reason TEXT,
  chief_complaint TEXT,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_telehealth_code UNIQUE (tenant_id, session_code)
);

ALTER TABLE his_telehealth_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_telehealth_sessions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_telehealth_sessions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_telehealth_tenant ON his_telehealth_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_telehealth_branch ON his_telehealth_sessions(tenant_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_his_telehealth_status ON his_telehealth_sessions(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_telehealth_patient ON his_telehealth_sessions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_telehealth_practitioner ON his_telehealth_sessions(tenant_id, practitioner_id);
CREATE INDEX IF NOT EXISTS idx_his_telehealth_time ON his_telehealth_sessions(tenant_id, scheduled_start_time);

-- 2. Telehealth Consultation Multi-Party Participants
CREATE TABLE IF NOT EXISTS his_telehealth_participants (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  session_id VARCHAR(64) NOT NULL REFERENCES his_telehealth_sessions(id) ON DELETE CASCADE,
  user_id VARCHAR(64) NOT NULL,
  user_type VARCHAR(32) NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  left_at TIMESTAMPTZ,
  is_muted BOOLEAN NOT NULL DEFAULT false,
  is_video_off BOOLEAN NOT NULL DEFAULT false,
  connection_quality VARCHAR(32) DEFAULT 'GOOD',
  device_info_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_telehealth_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_telehealth_participants FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_telehealth_participants
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_tele_parts_tenant ON his_telehealth_participants(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_tele_parts_session ON his_telehealth_participants(tenant_id, session_id);

-- 3. Telehealth Digital SOAP Notes & Electronic Prescriptions
CREATE TABLE IF NOT EXISTS his_telehealth_clinical_notes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  session_id VARCHAR(64) NOT NULL REFERENCES his_telehealth_sessions(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL,
  practitioner_id VARCHAR(64) NOT NULL,
  chief_complaint TEXT NOT NULL,
  history_of_present_illness TEXT,
  examination_observations TEXT,
  provisional_diagnosis VARCHAR(512) NOT NULL,
  advice_and_plan TEXT NOT NULL,
  prescription_items JSONB DEFAULT '[]'::jsonb,
  follow_up_date DATE,
  follow_up_instructions TEXT,
  is_signed_and_locked BOOLEAN NOT NULL DEFAULT true,
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_his_tele_notes_session UNIQUE (tenant_id, session_id)
);

ALTER TABLE his_telehealth_clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_telehealth_clinical_notes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_telehealth_clinical_notes
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_tele_notes_tenant ON his_telehealth_clinical_notes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_tele_notes_patient ON his_telehealth_clinical_notes(tenant_id, patient_id);
