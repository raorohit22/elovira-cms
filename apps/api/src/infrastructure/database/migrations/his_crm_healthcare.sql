-- Migration: 061_his_crm_healthcare.sql
-- Module 37: Healthcare CRM, Patient Experience & NPS Feedback
-- NABH Patient Rights, Lead Management, Wellness Campaigns & Recalls

CREATE TABLE IF NOT EXISTS his_patient_leads (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  lead_code VARCHAR(64) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NOT NULL,
  email VARCHAR(255),
  source VARCHAR(64) NOT NULL,
  clinical_interest VARCHAR(255) NOT NULL,
  status VARCHAR(64) NOT NULL DEFAULT 'NEW',
  assigned_to VARCHAR(64),
  converted_patient_id VARCHAR(64),
  converted_appointment_id VARCHAR(64),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_crm_lead_code UNIQUE (tenant_id, lead_code)
);

CREATE TABLE IF NOT EXISTS his_wellness_campaigns (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  campaign_code VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  package_name VARCHAR(255) NOT NULL,
  target_demographic VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  total_leads_generated INT NOT NULL DEFAULT 0,
  total_conversions INT NOT NULL DEFAULT 0,
  status VARCHAR(64) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_crm_campaign_code UNIQUE (tenant_id, campaign_code)
);

CREATE TABLE IF NOT EXISTS his_patient_feedback (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  encounter_id VARCHAR(64),
  department_id VARCHAR(64),
  nps_score INT NOT NULL,
  nps_category VARCHAR(32) NOT NULL,
  doctor_rating INT NOT NULL,
  nurse_rating INT NOT NULL,
  cleanliness_rating INT NOT NULL,
  billing_transparency_rating INT NOT NULL,
  comments TEXT,
  grievance_triggered BOOLEAN NOT NULL DEFAULT false,
  grievance_status VARCHAR(64),
  grievance_resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_clinical_recalls (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_phone VARCHAR(64) NOT NULL,
  recall_type VARCHAR(64) NOT NULL,
  due_recall_date DATE NOT NULL,
  channel VARCHAR(32) NOT NULL,
  message_text TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
  sent_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS Enforcement
ALTER TABLE his_patient_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_leads FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_leads
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_wellness_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_wellness_campaigns FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_wellness_campaigns
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_patient_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_feedback FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_feedback
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_clinical_recalls ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_clinical_recalls FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_clinical_recalls
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
