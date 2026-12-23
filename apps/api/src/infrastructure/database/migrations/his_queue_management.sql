-- ============================================================================
-- Migration 048: Enterprise Hospital Information System (HIS) Queue & Kiosk
-- ============================================================================
-- Relational Schema for Module 24: Queue Management & Self-Service Kiosk
-- Supporting Tokens, Priority Queueing, Room Dispatching, and Display States
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_opd_queue_tokens (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  token_number VARCHAR(32) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  department_name VARCHAR(128) NOT NULL,
  doctor_id VARCHAR(64),
  doctor_name VARCHAR(255),
  room_number VARCHAR(32),
  priority VARCHAR(32) NOT NULL DEFAULT 'ROUTINE',
  status VARCHAR(32) NOT NULL DEFAULT 'WAITING',
  issued_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  called_at TIMESTAMPTZ,
  consultation_started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  kiosk_terminal_id VARCHAR(64),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_opd_queue_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_opd_queue_tokens FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_opd_queue_tokens
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_q_tenant ON his_opd_queue_tokens(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_q_status ON his_opd_queue_tokens(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_q_dept ON his_opd_queue_tokens(tenant_id, department_id, status);
CREATE INDEX IF NOT EXISTS idx_his_q_priority ON his_opd_queue_tokens(tenant_id, priority);
