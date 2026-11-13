-- ============================================================================
-- Migration: 008_trash_comments_migrations_history_secops.sql
-- Description: Soft Deletes, Comments, Migrations, History Revisions, SecOps & API Keys
-- Enterprise Standard: MNC Enterprise Entity Lifecycle, Forensics & SecOps Schema
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Entity Lifecycle, Soft Deletes & Trash (Module 32)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trash_items (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(128) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    entity_name VARCHAR(255) NOT NULL,
    deleted_by VARCHAR(64) NOT NULL,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    purge_at TIMESTAMPTZ NOT NULL,
    payload JSONB NOT NULL,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_trash_tenant_purge ON trash_items(tenant_id, purge_at);
CREATE INDEX IF NOT EXISTS idx_trash_entity ON trash_items(tenant_id, entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- 2. Comments, Notes & Tagging (Module 33)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(128) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    author_id VARCHAR(64) NOT NULL,
    content TEXT NOT NULL,
    parent_comment_id VARCHAR(64) REFERENCES comments(id) ON DELETE CASCADE,
    mentions TEXT[] DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    is_internal BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_comments_entity ON comments(tenant_id, entity_type, entity_id, created_at);

CREATE TABLE IF NOT EXISTS tags (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    color VARCHAR(16) NOT NULL DEFAULT '#64748b',
    entity_type VARCHAR(128),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tags_tenant_name UNIQUE (tenant_id, name)
);

-- ----------------------------------------------------------------------------
-- 3. Data Migration & Sync Pipelines (Module 34)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS migration_plans (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    version INT NOT NULL,
    steps JSONB NOT NULL, -- [{ stepNumber, name, targetEntity, action }]
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, failed
    executed_steps INT NOT NULL DEFAULT 0,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ,
    CONSTRAINT uq_migration_plans_version UNIQUE (tenant_id, version)
);

CREATE TABLE IF NOT EXISTS sync_checkpoints (
    id VARCHAR(64) PRIMARY KEY,
    remote_source VARCHAR(128) NOT NULL,
    last_sync_timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    records_synced BIGINT NOT NULL DEFAULT 0,
    cursor TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_sync_checkpoints UNIQUE (tenant_id, remote_source)
);

-- ----------------------------------------------------------------------------
-- 4. Record History & Revisions (Module 35)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS entity_revisions (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(128) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    revision_number INT NOT NULL,
    snapshot JSONB NOT NULL,
    changed_by VARCHAR(64) NOT NULL,
    change_reason TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_entity_revisions UNIQUE (tenant_id, entity_type, entity_id, revision_number)
);

CREATE INDEX IF NOT EXISTS idx_entity_revisions_lookup ON entity_revisions(tenant_id, entity_type, entity_id, revision_number DESC);

-- ----------------------------------------------------------------------------
-- 5. Security Operations & Threat Detection (Module 37)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ip_rules (
    id VARCHAR(64) PRIMARY KEY,
    ip_address VARCHAR(64) NOT NULL,
    action VARCHAR(16) NOT NULL DEFAULT 'block', -- block, allow
    reason TEXT NOT NULL,
    expires_at TIMESTAMPTZ,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ip_rules_lookup ON ip_rules(tenant_id, ip_address);

CREATE TABLE IF NOT EXISTS security_alerts (
    id VARCHAR(64) PRIMARY KEY,
    threat_level VARCHAR(32) NOT NULL, -- low, medium, high, critical
    event_type VARCHAR(128) NOT NULL,
    source_ip VARCHAR(64),
    user_id VARCHAR(64),
    description TEXT NOT NULL,
    is_resolved BOOLEAN NOT NULL DEFAULT false,
    resolved_at TIMESTAMPTZ,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_security_alerts_tenant ON security_alerts(tenant_id, threat_level, is_resolved);

-- ----------------------------------------------------------------------------
-- 6. API Keys (Machine Identity - Module 1 Extension)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS api_keys (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    key_prefix VARCHAR(32) NOT NULL,
    hashed_secret VARCHAR(64) NOT NULL, -- SHA-256 hash of secret
    permissions TEXT[] NOT NULL DEFAULT '{}',
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(key_prefix, is_active);
CREATE INDEX IF NOT EXISTS idx_api_keys_tenant ON api_keys(tenant_id);
