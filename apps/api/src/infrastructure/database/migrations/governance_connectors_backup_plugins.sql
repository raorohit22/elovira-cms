-- ============================================================================
-- Migration: 007_governance_connectors_backup_plugins.sql
-- Description: GDPR/Privacy, API Connectors, Disaster Recovery Snapshots & Microkernel Plugins
-- Enterprise Standard: MNC Enterprise Compliance, Third-Party Connectors & Plugin Lifecycle
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Privacy & Data Governance (Module 27)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_records (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    purpose VARCHAR(128) NOT NULL,
    is_granted BOOLEAN NOT NULL,
    ip_address VARCHAR(64),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    withdrawn_at TIMESTAMPTZ,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_consent_records_user ON consent_records(tenant_id, user_id);

CREATE TABLE IF NOT EXISTS subject_access_requests (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    request_type VARCHAR(32) NOT NULL, -- export_data, erasure_request
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- pending, processing, completed, rejected
    notes TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sar_requests ON subject_access_requests(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 2. API Gateway & External Connectors (Module 28)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS connector_definitions (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    protocol VARCHAR(32) NOT NULL, -- http_rest, graphql, webhook, sftp
    base_url TEXT NOT NULL,
    auth_strategy VARCHAR(32) NOT NULL, -- none, api_key, bearer_token, basic, oauth2
    auth_config JSONB,
    default_headers JSONB,
    rate_limit_rps INT NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT true,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS connector_dispatch_logs (
    id VARCHAR(64) PRIMARY KEY,
    connector_id VARCHAR(64) NOT NULL REFERENCES connector_definitions(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    method VARCHAR(16) NOT NULL,
    status_code INT NOT NULL,
    duration_ms INT NOT NULL,
    error_message TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    dispatched_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dispatch_logs ON connector_dispatch_logs(tenant_id, connector_id, dispatched_at DESC);

-- ----------------------------------------------------------------------------
-- 3. Backup & Disaster Recovery Snapshots (Module 30)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS backup_snapshots (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(32) NOT NULL DEFAULT 'full', -- full, incremental, differential
    status VARCHAR(32) NOT NULL DEFAULT 'completed', -- completed, verified, failed
    size_bytes BIGINT NOT NULL,
    checksum_sha256 VARCHAR(64) NOT NULL,
    destination_url TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_backup_snapshots_tenant ON backup_snapshots(tenant_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Module & Plugin Management (Module 31)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plugin_manifests (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    version VARCHAR(32) NOT NULL, -- Semver
    description TEXT,
    author VARCHAR(128),
    dependencies JSONB DEFAULT '{}'::jsonb,
    extension_hooks TEXT[] DEFAULT '{}',
    status VARCHAR(32) NOT NULL DEFAULT 'installed', -- installed, active, disabled, uninstalled
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    installed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    activated_at TIMESTAMPTZ,
    CONSTRAINT uq_plugins_tenant_name UNIQUE (tenant_id, name)
);

CREATE INDEX IF NOT EXISTS idx_plugins_tenant_status ON plugin_manifests(tenant_id, status);
