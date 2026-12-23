-- ============================================================================
-- Migration: 010_advanced_enterprise_capabilities.sql
-- Description: Advanced Enterprise Capabilities Architecture:
--   1. Submittable / Amendable Ledger Engine (Immutable compliance)
--   2. Auto-Repeat / Recurring Document Engine (Generic document cron cloning)
--   3. Cryptographic Audit Hash Chaining (SHA-256 forward-linked blocks)
--   4. Field-Level Permissions (PermLevels 0-9 column masking)
--   5. Contextual User Match Permissions (Dynamic row-level dimension scoping)
--   6. Device Fingerprinting & Anomaly Detection (Impossible Travel risk engine)
--   7. Spatial & Geofencing Primitives (Polygons, Circles, and Proximity)
--   8. Prepared Reports & Async Query Offloading
--   9. Real-Time Collaborative Record Editing Collision Locks
--  10. PostgreSQL Row-Level Security (RLS) on all new enterprise tables
-- ============================================================================

-- 1. Submittable / Amendable Ledger Documents
CREATE TABLE IF NOT EXISTS ledger_documents (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    entity_type VARCHAR(64) NOT NULL,
    docstatus INT NOT NULL DEFAULT 0, -- 0: Draft, 1: Submitted (Frozen), 2: Cancelled
    amended_from VARCHAR(64),
    amendment_version INT NOT NULL DEFAULT 0,
    submitted_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ledger_docs_tenant ON ledger_documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ledger_docs_entity ON ledger_documents(tenant_id, entity_type, docstatus);

-- 2. Auto-Repeat / Recurring Document Engine
CREATE TABLE IF NOT EXISTS auto_repeat_rules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    entity_type VARCHAR(64) NOT NULL,
    reference_id VARCHAR(64) NOT NULL,
    frequency VARCHAR(32) NOT NULL, -- DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY
    start_date DATE NOT NULL,
    end_date DATE,
    next_execution_date DATE NOT NULL,
    auto_submit BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    total_executions INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auto_repeat_tenant ON auto_repeat_rules(tenant_id, status);

-- 3. Cryptographic Audit Hash Chain
CREATE TABLE IF NOT EXISTS audit_hash_chain (
    block_id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    block_index BIGINT NOT NULL,
    prev_hash VARCHAR(64) NOT NULL,
    payload_hash VARCHAR(64) NOT NULL,
    current_hash VARCHAR(64) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_audit_hash_chain ON audit_hash_chain(tenant_id, block_index);

-- 4. Field-Level Permissions (PermLevels 0-9)
CREATE TABLE IF NOT EXISTS field_permissions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    role_id VARCHAR(64) NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    entity_type VARCHAR(64) NOT NULL,
    field_name VARCHAR(64) NOT NULL,
    perm_level INT NOT NULL DEFAULT 0, -- 0 (General) to 9 (Restricted/Confidential)
    allow_read BOOLEAN NOT NULL DEFAULT TRUE,
    allow_write BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_field_perms_tenant ON field_permissions(tenant_id, entity_type, role_id);

-- 5. Contextual User Match Permissions (Dimension Scoping)
CREATE TABLE IF NOT EXISTS user_permissions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dimension VARCHAR(64) NOT NULL, -- e.g. department, territory, cost_center
    allowed_values JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_strict BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_perms_tenant ON user_permissions(tenant_id, user_id, dimension);

-- 6. User Device Fingerprinting & Anomaly Detection
CREATE TABLE IF NOT EXISTS user_devices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_fingerprint VARCHAR(128) NOT NULL,
    device_name VARCHAR(128),
    ip_address VARCHAR(45) NOT NULL,
    latitude NUMERIC(10, 6),
    longitude NUMERIC(10, 6),
    city VARCHAR(64),
    country VARCHAR(64),
    trusted BOOLEAN NOT NULL DEFAULT FALSE,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_devices_tenant ON user_devices(tenant_id, user_id);

-- 7. Spatial & Geofencing Primitives
CREATE TABLE IF NOT EXISTS geofences (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    geometry_type VARCHAR(32) NOT NULL DEFAULT 'POLYGON', -- POLYGON or CIRCLE
    center_latitude NUMERIC(10, 6),
    center_longitude NUMERIC(10, 6),
    radius_meters NUMERIC(12, 2),
    polygon_coordinates JSONB NOT NULL DEFAULT '[]'::jsonb,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_geofences_tenant ON geofences(tenant_id);

-- 8. Prepared Reports & Async Query Offloading
CREATE TABLE IF NOT EXISTS prepared_reports (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    report_name VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'QUEUED', -- QUEUED, PROCESSING, COMPLETED, FAILED
    requested_by VARCHAR(64) NOT NULL,
    execution_time_ms INT DEFAULT 0,
    row_count INT DEFAULT 0,
    result_uri VARCHAR(255),
    filters JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_prep_reports_tenant ON prepared_reports(tenant_id, status);

-- 9. Real-Time Collaborative Record Editing Collision Locks
CREATE TABLE IF NOT EXISTS record_edit_locks (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    entity_type VARCHAR(64) NOT NULL,
    record_id VARCHAR(64) NOT NULL,
    locked_by_user_id VARCHAR(64) NOT NULL,
    locked_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_edit_locks_lookup ON record_edit_locks(tenant_id, entity_type, record_id);

-- 10. PostgreSQL Row-Level Security (RLS) Activation
DO $$
DECLARE
    tbl text;
    advanced_tables text[] := ARRAY[
        'ledger_documents',
        'auto_repeat_rules',
        'audit_hash_chain',
        'field_permissions',
        'user_permissions',
        'user_devices',
        'geofences',
        'prepared_reports',
        'record_edit_locks'
    ];
BEGIN
    FOREACH tbl IN ARRAY advanced_tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I
             FOR ALL
             USING (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), ''''))
             WITH CHECK (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), ''''));',
            tbl
        );
    END LOOP;
END $$;
