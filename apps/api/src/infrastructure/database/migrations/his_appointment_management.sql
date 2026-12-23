-- ============================================================================
-- Migration 047: Enterprise Hospital Information System (HIS) Appointment Management
-- ============================================================================
-- Relational Schema for Module 23: Appointment Management & Doctor Scheduling
-- Supporting Bookings, Slots, Multi-Channel Channels, Check-Ins, and Rescheduling
-- Guaranteed Security: 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY
-- ============================================================================

CREATE TABLE IF NOT EXISTS his_appointments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  branch_id VARCHAR(64) NOT NULL,
  appointment_number VARCHAR(64) NOT NULL UNIQUE,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_mrn VARCHAR(64) NOT NULL,
  patient_phone VARCHAR(64) NOT NULL,
  doctor_id VARCHAR(64) NOT NULL,
  doctor_name VARCHAR(255) NOT NULL,
  department_id VARCHAR(64) NOT NULL,
  department_name VARCHAR(128) NOT NULL,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  appointment_type VARCHAR(32) NOT NULL DEFAULT 'NEW_CONSULTATION',
  status VARCHAR(32) NOT NULL DEFAULT 'CONFIRMED',
  cancellation_reason TEXT,
  clinical_notes TEXT,
  booked_via VARCHAR(32) NOT NULL DEFAULT 'RECEPTION_DESK',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE his_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_appointments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_appointments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

CREATE INDEX IF NOT EXISTS idx_his_apt_tenant ON his_appointments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_his_apt_doctor ON his_appointments(tenant_id, doctor_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_his_apt_patient ON his_appointments(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_his_apt_status ON his_appointments(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_his_apt_date ON his_appointments(tenant_id, appointment_date);
