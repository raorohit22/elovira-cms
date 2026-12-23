-- Migration: 079_core_enterprise_geofencing.sql
-- Core Platform: Enterprise Geofencing & Spatial Boundary Engine (Fleetbase Production Standard)

CREATE TABLE IF NOT EXISTS geo_zones (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  name VARCHAR(128) NOT NULL,
  code VARCHAR(64) NOT NULL,
  description TEXT,
  fence_type VARCHAR(32) NOT NULL DEFAULT 'POLYGON',
  geometry JSONB NOT NULL DEFAULT '[]'::jsonb,
  center_latitude NUMERIC(10, 7),
  center_longitude NUMERIC(10, 7),
  radius_meters NUMERIC(10, 2),
  bounding_box JSONB,
  color VARCHAR(32) DEFAULT '#3B82F6',
  stroke_color VARCHAR(32) DEFAULT '#1D4ED8',
  speed_limit_kmh NUMERIC(6, 2),
  dwell_threshold_minutes INTEGER,
  trigger_on_entry BOOLEAN NOT NULL DEFAULT true,
  trigger_on_exit BOOLEAN NOT NULL DEFAULT true,
  is_restricted BOOLEAN NOT NULL DEFAULT false,
  allowed_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_geo_zones_code UNIQUE (tenant_id, code)
);

CREATE INDEX IF NOT EXISTS idx_geo_zones_tenant ON geo_zones(tenant_id);
CREATE INDEX IF NOT EXISTS idx_geo_zones_status ON geo_zones(tenant_id, status);

CREATE TABLE IF NOT EXISTS geo_subject_states (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  subject_type VARCHAR(32) NOT NULL,
  subject_id VARCHAR(64) NOT NULL,
  subject_name VARCHAR(128),
  geofence_id VARCHAR(64) NOT NULL REFERENCES geo_zones(id) ON DELETE CASCADE,
  is_inside BOOLEAN NOT NULL DEFAULT false,
  entered_at TIMESTAMPTZ,
  exited_at TIMESTAMPTZ,
  dwell_duration_minutes NUMERIC(10, 2),
  last_ping_latitude NUMERIC(10, 7),
  last_ping_longitude NUMERIC(10, 7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_geo_subject_state UNIQUE (tenant_id, subject_type, subject_id, geofence_id)
);

CREATE INDEX IF NOT EXISTS idx_geo_states_lookup ON geo_subject_states(tenant_id, subject_type, subject_id);
CREATE INDEX IF NOT EXISTS idx_geo_states_inside ON geo_subject_states(tenant_id, is_inside);

CREATE TABLE IF NOT EXISTS geo_event_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  event_type VARCHAR(32) NOT NULL,
  subject_type VARCHAR(32) NOT NULL,
  subject_id VARCHAR(64) NOT NULL,
  subject_name VARCHAR(128),
  subject_role VARCHAR(64),
  geofence_id VARCHAR(64) NOT NULL REFERENCES geo_zones(id) ON DELETE CASCADE,
  geofence_name VARCHAR(128) NOT NULL,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  speed_kmh NUMERIC(6, 2),
  dwell_duration_minutes NUMERIC(10, 2),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_geo_events_tenant ON geo_event_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_geo_events_geofence ON geo_event_logs(tenant_id, geofence_id);
CREATE INDEX IF NOT EXISTS idx_geo_events_subject ON geo_event_logs(tenant_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_geo_events_time ON geo_event_logs(tenant_id, occurred_at);

-- Row-Level Security
ALTER TABLE geo_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_zones FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS geo_zones_tenant_isolation ON geo_zones;
CREATE POLICY geo_zones_tenant_isolation ON geo_zones
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE geo_subject_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_subject_states FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS geo_subject_states_tenant_isolation ON geo_subject_states;
CREATE POLICY geo_subject_states_tenant_isolation ON geo_subject_states
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE geo_event_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_event_logs FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS geo_event_logs_tenant_isolation ON geo_event_logs;
CREATE POLICY geo_event_logs_tenant_isolation ON geo_event_logs
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));
