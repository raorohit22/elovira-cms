-- Migration: 075_his_offline_data_sync.sql
-- Module 51: Healthcare Offline Data Sync & Edge Resilience

CREATE TABLE IF NOT EXISTS his_offline_sync_queue (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  device_id VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  operation VARCHAR(32) NOT NULL,
  client_timestamp TIMESTAMPTZ NOT NULL,
  payload_json JSONB NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  conflict_reason TEXT,
  resolved_payload JSONB,
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_device_sync_states (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  device_id VARCHAR(64) NOT NULL,
  device_model VARCHAR(128) NOT NULL,
  app_version VARCHAR(32) NOT NULL,
  last_sync_sequence_number INT NOT NULL DEFAULT 0,
  last_sync_timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  registered_to_staff_id VARCHAR(64) NOT NULL,
  CONSTRAINT uq_device_tenant UNIQUE (tenant_id, device_id)
);

-- RLS
ALTER TABLE his_offline_sync_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_offline_sync_queue FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_offline_sync_queue
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_device_sync_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_device_sync_states FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_device_sync_states
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
