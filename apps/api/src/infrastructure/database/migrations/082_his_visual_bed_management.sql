-- Migration: 082_his_visual_bed_management.sql
-- Module: Visual Bed & Ward Management
-- Interactive 2D Bed Board, Floor Grid, Infection Isolation & Maintenance Workflows

-- =============================================================================
-- 1. Extend his_beds with Spatial Grid, Isolation, Reservation & Maintenance
-- =============================================================================
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS room_number VARCHAR(32) DEFAULT 'R-101';
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS bay VARCHAR(32) DEFAULT 'BAY-A';
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS grid_row INT DEFAULT 1;
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS grid_col INT DEFAULT 1;
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS isolation_type VARCHAR(32) DEFAULT 'NONE';
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS isolation_reason TEXT;
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS infectious_organism VARCHAR(128);
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS reserved_for_patient_id VARCHAR(64);
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS reserved_for_patient_name VARCHAR(255);
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS reservation_expires_at TIMESTAMPTZ;
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS maintenance_category VARCHAR(64);
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS maintenance_notes TEXT;
ALTER TABLE his_beds ADD COLUMN IF NOT EXISTS maintenance_assigned_to VARCHAR(64);

-- =============================================================================
-- 2. Bed Maintenance Lifecycle Logs
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_bed_maintenance_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bed_id VARCHAR(64) NOT NULL REFERENCES his_beds(id) ON DELETE CASCADE,
  category VARCHAR(64) NOT NULL CHECK (category IN ('ELECTRICAL', 'MECHANICAL', 'PLUMBING', 'BIOMEDICAL_EQUIPMENT', 'STRUCTURAL', 'GENERAL')),
  reported_issue TEXT NOT NULL,
  assigned_technician_id VARCHAR(64),
  assigned_technician_name VARCHAR(255),
  status VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('REPORTED', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED')),
  reported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ,
  resolution_notes TEXT,
  inspected_by_id VARCHAR(64),
  inspected_by_name VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bed_maint_tenant ON his_bed_maintenance_logs(tenant_id, bed_id);
CREATE INDEX IF NOT EXISTS idx_bed_maint_status ON his_bed_maintenance_logs(tenant_id, status);

ALTER TABLE his_bed_maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bed_maintenance_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_bed_maintenance_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- =============================================================================
-- 3. Bed Reservations
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_bed_reservations (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bed_id VARCHAR(64) NOT NULL REFERENCES his_beds(id) ON DELETE CASCADE,
  patient_id VARCHAR(64) NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  reserved_by_id VARCHAR(64) NOT NULL,
  reserved_by_name VARCHAR(255) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLAIMED', 'EXPIRED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bed_res_tenant ON his_bed_reservations(tenant_id, bed_id);
CREATE INDEX IF NOT EXISTS idx_bed_res_patient ON his_bed_reservations(tenant_id, patient_id);

ALTER TABLE his_bed_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bed_reservations FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_bed_reservations
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- =============================================================================
-- 4. Infection Control & Precaution Isolation Logs
-- =============================================================================
CREATE TABLE IF NOT EXISTS his_bed_isolation_logs (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  bed_id VARCHAR(64) NOT NULL REFERENCES his_beds(id) ON DELETE CASCADE,
  isolation_type VARCHAR(32) NOT NULL CHECK (isolation_type IN ('NONE', 'CONTACT', 'DROPLET', 'AIRBORNE', 'PROTECTIVE_ENVIRONMENT')),
  infectious_organism VARCHAR(128),
  reason TEXT NOT NULL,
  ppe_requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  placed_by_id VARCHAR(64) NOT NULL,
  placed_by_name VARCHAR(255) NOT NULL,
  placed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  discontinued_at TIMESTAMPTZ,
  discontinued_by_id VARCHAR(64),
  discontinued_by_name VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bed_iso_tenant ON his_bed_isolation_logs(tenant_id, bed_id);

ALTER TABLE his_bed_isolation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_bed_isolation_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_bed_isolation_logs
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
