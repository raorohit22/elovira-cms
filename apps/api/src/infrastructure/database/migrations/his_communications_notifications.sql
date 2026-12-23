-- Migration: 070_his_communications_notifications.sql
-- Module 46: Healthcare Communications & Multi-Channel Notifications

CREATE TABLE IF NOT EXISTS his_notification_templates (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  template_code VARCHAR(64) NOT NULL,
  channel VARCHAR(32) NOT NULL,
  message_type VARCHAR(64) NOT NULL,
  subject_template VARCHAR(255) NOT NULL,
  body_template TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_tmpl_code_channel UNIQUE (tenant_id, template_code, channel)
);

CREATE TABLE IF NOT EXISTS his_communication_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  recipient_id VARCHAR(64) NOT NULL,
  recipient_type VARCHAR(32) NOT NULL,
  destination_address VARCHAR(255) NOT NULL,
  channel VARCHAR(32) NOT NULL,
  message_type VARCHAR(64) NOT NULL,
  content_payload TEXT NOT NULL,
  external_message_id VARCHAR(128),
  status VARCHAR(32) NOT NULL DEFAULT 'QUEUED',
  retry_count INT NOT NULL DEFAULT 0,
  error_message TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  delivered_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS his_patient_communication_preferences (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  patient_id VARCHAR(64) NOT NULL,
  allow_email BOOLEAN NOT NULL DEFAULT TRUE,
  allow_sms BOOLEAN NOT NULL DEFAULT TRUE,
  allow_whatsapp BOOLEAN NOT NULL DEFAULT TRUE,
  preferred_language VARCHAR(16) NOT NULL DEFAULT 'en',
  quiet_hours_start VARCHAR(8),
  quiet_hours_end VARCHAR(8),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_pat_comm_pref UNIQUE (tenant_id, patient_id)
);

-- RLS
ALTER TABLE his_notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_notification_templates FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_notification_templates
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_communication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_communication_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_communication_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_patient_communication_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_patient_communication_preferences FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_patient_communication_preferences
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
