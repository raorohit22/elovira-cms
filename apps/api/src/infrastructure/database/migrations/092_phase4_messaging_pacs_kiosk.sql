-- Migration: 092_phase4_messaging_pacs_kiosk.sql
-- Adds persistent omnichannel delivery logs, WebRTC teleconsultation signaling state,
-- and PACS DICOM metadata columns on his_radiology_orders.

CREATE TABLE IF NOT EXISTS notification_delivery_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  dispatch_id VARCHAR(64) NOT NULL,
  channel VARCHAR(32) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  recipient VARCHAR(255) NOT NULL,
  subject TEXT,
  body TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'DELIVERED' CHECK (status IN ('DELIVERED', 'FAILED', 'QUEUED', 'SKIPPED')),
  provider_message_id VARCHAR(255),
  error_message TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE notification_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_delivery_logs FORCE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'notification_delivery_logs' AND policyname = 'tenant_isolation_policy'
  ) THEN
    CREATE POLICY tenant_isolation_policy ON notification_delivery_logs
      FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_notif_delivery_logs_tenant ON notification_delivery_logs(tenant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS cln_teleconsultation_signals (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  room_id VARCHAR(128) NOT NULL,
  sender_user_id VARCHAR(64) NOT NULL,
  signal_type VARCHAR(32) NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice-candidate', 'peer-joined', 'peer-left')),
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE cln_teleconsultation_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE cln_teleconsultation_signals FORCE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'cln_teleconsultation_signals' AND policyname = 'tenant_isolation_policy'
  ) THEN
    CREATE POLICY tenant_isolation_policy ON cln_teleconsultation_signals
      FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_tele_signals_room ON cln_teleconsultation_signals(tenant_id, room_id, created_at ASC);

ALTER TABLE his_radiology_orders
  ADD COLUMN IF NOT EXISTS dicom_study_uid VARCHAR(128),
  ADD COLUMN IF NOT EXISTS study_file_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS dicom_metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb;
