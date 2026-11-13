-- ============================================================================
-- Migration: 006_search_mdm_exchange_reporting_numbering.sql
-- Description: Search Indices, Reference Data (MDM), Bulk Operations, Reports & Sequences
-- Enterprise Standard: MNC Enterprise Information Retrieval, Bulk Ingestion & MDM Schemas
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Search Index Catalog (Module 18)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS search_documents (
    id VARCHAR(128) NOT NULL,
    entity_type VARCHAR(128) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    attributes JSONB DEFAULT '{}'::jsonb,
    search_vector TSVECTOR GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(body, '')), 'B')
    ) STORED,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (tenant_id, id)
);

CREATE INDEX IF NOT EXISTS idx_search_vector ON search_documents USING gin (search_vector);
CREATE INDEX IF NOT EXISTS idx_search_tags ON search_documents USING gin (tags);

-- ----------------------------------------------------------------------------
-- 2. Master Data Management & Reference Tables (Module 22)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reference_tables (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(64) NOT NULL, -- e.g. 'COUNTRIES', 'PAYMENT_TERMS'
    name VARCHAR(128) NOT NULL,
    description TEXT,
    is_hierarchical BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_ref_tables_code UNIQUE (tenant_id, code)
);

CREATE TABLE IF NOT EXISTS reference_items (
    id VARCHAR(64) PRIMARY KEY,
    table_code VARCHAR(64) NOT NULL,
    code VARCHAR(64) NOT NULL, -- e.g. 'US', 'NET_30'
    label VARCHAR(128) NOT NULL,
    parent_code VARCHAR(64),
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_ref_items_code UNIQUE (tenant_id, table_code, code)
);

CREATE INDEX IF NOT EXISTS idx_ref_items_lookup ON reference_items(tenant_id, table_code, is_active, sort_order);

-- ----------------------------------------------------------------------------
-- 3. Bulk Data Import & Ingestion Jobs (Module 23)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS import_jobs (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(128) NOT NULL,
    format VARCHAR(16) NOT NULL, -- csv, json
    total_rows INT NOT NULL,
    processed_rows INT NOT NULL DEFAULT 0,
    successful_rows INT NOT NULL DEFAULT 0,
    failed_rows INT NOT NULL DEFAULT 0,
    errors JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(32) NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
    is_dry_run BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_import_jobs_tenant ON import_jobs(tenant_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. Analytical Reporting Definitions (Module 24)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS report_definitions (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    entity_type VARCHAR(128) NOT NULL,
    metrics JSONB NOT NULL, -- [{ field, fn, alias }]
    group_by TEXT[] DEFAULT '{}',
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_report_definitions_tenant ON report_definitions(tenant_id, entity_type);

-- ----------------------------------------------------------------------------
-- 5. Document Templates (Module 25)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS document_templates (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(128) NOT NULL,
    format VARCHAR(16) NOT NULL DEFAULT 'html', -- html, text, markdown
    content TEXT NOT NULL,
    header_template TEXT,
    footer_template TEXT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_doc_templates_code UNIQUE (tenant_id, code)
);

-- ----------------------------------------------------------------------------
-- 6. Sequential Numbering & Naming Series (Module 26)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS naming_series (
    id VARCHAR(64) PRIMARY KEY,
    series_key VARCHAR(64) NOT NULL, -- e.g. 'INV', 'PO', 'TICKET'
    prefix VARCHAR(32) NOT NULL,
    pattern VARCHAR(128) NOT NULL, -- e.g. '{PREFIX}-{YYYY}-{#####}'
    current_number BIGINT NOT NULL DEFAULT 0,
    step INT NOT NULL DEFAULT 1,
    padding INT NOT NULL DEFAULT 5,
    reset_policy VARCHAR(16) NOT NULL DEFAULT 'never', -- never, yearly, monthly
    last_reset_year INT,
    last_reset_month INT,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_naming_series UNIQUE (tenant_id, series_key)
);

CREATE INDEX IF NOT EXISTS idx_naming_series_lookup ON naming_series(tenant_id, series_key);
