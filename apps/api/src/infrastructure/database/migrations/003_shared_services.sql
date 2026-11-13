-- ============================================================================
-- Migration: 003_shared_services.sql
-- Description: Webhooks, Workflows (FSM), Distributed Settings & File Storage
-- Enterprise Standard: MNC Enterprise Workflow & Async Integration Schema
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Webhooks & Outbound Integrations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS webhook_subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    target_url TEXT NOT NULL,
    secret VARCHAR(255) NOT NULL, -- For HMAC-SHA256 signing
    events TEXT[] NOT NULL, -- e.g. ARRAY['order.created', 'user.*']
    is_active BOOLEAN NOT NULL DEFAULT true,
    description TEXT,
    retry_limit INT NOT NULL DEFAULT 5,
    timeout_ms INT NOT NULL DEFAULT 10000,
    headers JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_webhooks_tenant_active ON webhook_subscriptions(tenant_id, is_active);

CREATE TABLE IF NOT EXISTS webhook_delivery_logs (
    id VARCHAR(64) PRIMARY KEY,
    webhook_id VARCHAR(64) NOT NULL REFERENCES webhook_subscriptions(id) ON DELETE CASCADE,
    event_type VARCHAR(128) NOT NULL,
    payload JSONB NOT NULL,
    response_status INT,
    response_body TEXT,
    duration_ms INT NOT NULL,
    attempt INT NOT NULL DEFAULT 1,
    success BOOLEAN NOT NULL,
    error_message TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_webhook_logs_lookup ON webhook_delivery_logs(tenant_id, webhook_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 2. Workflow & State Machine Engine
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflows (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    entity_type VARCHAR(128) NOT NULL,
    states TEXT[] NOT NULL, -- e.g. ARRAY['Draft', 'Pending', 'Approved', 'Rejected']
    initial_state VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_workflow_tenant_entity UNIQUE (tenant_id, entity_type)
);

CREATE INDEX IF NOT EXISTS idx_workflows_lookup ON workflows(tenant_id, entity_type);

CREATE TABLE IF NOT EXISTS workflow_transitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id VARCHAR(64) NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    action VARCHAR(64) NOT NULL, -- e.g. 'submit', 'approve', 'reject'
    from_state VARCHAR(64) NOT NULL,
    to_state VARCHAR(64) NOT NULL,
    required_roles TEXT[] DEFAULT '{}',
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workflow_transitions ON workflow_transitions(workflow_id, from_state);

CREATE TABLE IF NOT EXISTS workflow_histories (
    id VARCHAR(64) PRIMARY KEY,
    workflow_id VARCHAR(64) NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    record_id VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    from_state VARCHAR(64) NOT NULL,
    to_state VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    transitioned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workflow_histories_record ON workflow_histories(tenant_id, record_id, transitioned_at DESC);

-- ----------------------------------------------------------------------------
-- 3. System Configuration & Settings (Dual-Tier Store)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(128) NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    is_encrypted BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_settings_tenant_key UNIQUE (tenant_id, key)
);

CREATE INDEX IF NOT EXISTS idx_settings_tenant_key ON system_settings(tenant_id, key);

-- ----------------------------------------------------------------------------
-- 4. File, Attachment & Object Storage Records
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS file_records (
    id VARCHAR(64) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    size_bytes BIGINT NOT NULL,
    storage_provider VARCHAR(32) NOT NULL DEFAULT 's3', -- s3, local, gcs
    storage_path TEXT NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL,
    is_private BOOLEAN NOT NULL DEFAULT true,
    owner_id VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_file_records_tenant ON file_records(tenant_id, is_private);
CREATE INDEX IF NOT EXISTS idx_file_records_owner ON file_records(owner_id);
