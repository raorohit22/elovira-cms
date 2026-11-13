-- Migration: 068_his_geofencing.sql
-- Module 44: Healthcare Geofencing & Campus Perimeter Security

CREATE TABLE IF NOT EXISTS his_geofence_zones (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  zone_code VARCHAR(64) NOT NULL,
  zone_name VARCHAR(128) NOT NULL,
  zone_type VARCHAR(64) NOT NULL,
  fence_shape VARCHAR(32) NOT NULL DEFAULT 'CIRCLE',
  center_latitude NUMERIC(10, 7) NOT NULL,
  center_longitude NUMERIC(10, 7) NOT NULL,
  radius_meters NUMERIC(10, 2) NOT NULL,
  polygon_coordinates JSONB,
  allowed_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_restricted BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_geofence_zone_code UNIQUE (tenant_id, zone_code)
);

CREATE TABLE IF NOT EXISTS his_location_events (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  subject_type VARCHAR(32) NOT NULL,
  subject_id VARCHAR(64) NOT NULL,
  subject_name VARCHAR(128) NOT NULL,
  current_latitude NUMERIC(10, 7) NOT NULL,
  current_longitude NUMERIC(10, 7) NOT NULL,
  current_zone_id VARCHAR(64),
  battery_level INT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_geofence_breach_alerts (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  zone_id VARCHAR(64) NOT NULL,
  zone_name VARCHAR(128) NOT NULL,
  subject_type VARCHAR(32) NOT NULL,
  subject_id VARCHAR(64) NOT NULL,
  subject_name VARCHAR(128) NOT NULL,
  breach_type VARCHAR(64) NOT NULL,
  severity VARCHAR(32) NOT NULL,
  latitude NUMERIC(10, 7) NOT NULL,
  longitude NUMERIC(10, 7) NOT NULL,
  remarks TEXT,
  resolved_by VARCHAR(64),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS
ALTER TABLE his_geofence_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_geofence_zones FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_geofence_zones
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_location_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_location_events FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_location_events
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_geofence_breach_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_geofence_breach_alerts FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_geofence_breach_alerts
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
