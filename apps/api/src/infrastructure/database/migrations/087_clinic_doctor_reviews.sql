-- 087_clinic_doctor_reviews.sql
-- Module: Clinic / Doctor Portal Patient Reviews & Practitioner Feedback

CREATE TABLE IF NOT EXISTS cln_doctor_reviews (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  practitioner_id VARCHAR(64) NOT NULL REFERENCES cln_practitioners(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL REFERENCES cln_patients(id) ON DELETE CASCADE,
  rating NUMERIC(2,1) NOT NULL CHECK (rating >= 1.0 AND rating <= 5.0),
  comment TEXT NOT NULL,
  reply TEXT,
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cln_doctor_reviews_prac ON cln_doctor_reviews(tenant_id, practitioner_id);

-- Expand cln_appointments status check to support PENDING triage status
ALTER TABLE cln_appointments DROP CONSTRAINT IF EXISTS cln_appointments_status_check;
ALTER TABLE cln_appointments ADD CONSTRAINT cln_appointments_status_check CHECK (status IN ('SCHEDULED', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'RESCHEDULED', 'NO_SHOW', 'PENDING'));

