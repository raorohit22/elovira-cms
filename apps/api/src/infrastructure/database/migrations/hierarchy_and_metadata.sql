-- ============================================================================
-- Migration: 002_hierarchy_and_metadata.sql
-- Description: Organizational Hierarchy (Nested Set), Dynamic Custom Fields & Business Primitives
-- Enterprise Standard: MNC Nested Set Tree & Dynamic JSONB Schemas
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Organizational Hierarchy (Nested Set MPTT Model)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS organization_nodes (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(64) NOT NULL DEFAULT 'department', -- root, department, cost_center, branch
    parent_id VARCHAR(64) REFERENCES organization_nodes(id) ON DELETE CASCADE,
    lft INT NOT NULL,
    rgt INT NOT NULL,
    depth INT NOT NULL DEFAULT 0,
    metadata JSONB DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_org_nodes_tenant_bounds ON organization_nodes(tenant_id, lft, rgt);
CREATE INDEX IF NOT EXISTS idx_org_nodes_parent_id ON organization_nodes(parent_id);

-- ----------------------------------------------------------------------------
-- 2. Metadata & Custom Field Definitions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS custom_field_definitions (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(128) NOT NULL, -- e.g. 'User', 'Customer', 'Invoice'
    field_name VARCHAR(128) NOT NULL,
    label VARCHAR(255) NOT NULL,
    field_type VARCHAR(64) NOT NULL, -- text, number, boolean, date, select, json
    is_required BOOLEAN NOT NULL DEFAULT false,
    default_value JSONB,
    validation_regex VARCHAR(255),
    options JSONB, -- For select dropdowns
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_custom_fields_tenant_entity_field UNIQUE (tenant_id, entity_type, field_name)
);

CREATE INDEX IF NOT EXISTS idx_custom_fields_lookup ON custom_field_definitions(tenant_id, entity_type);

CREATE TABLE IF NOT EXISTS entity_custom_values (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(128) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    custom_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_entity_custom_values UNIQUE (tenant_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_entity_custom_data ON entity_custom_values USING gin (custom_data);

-- ----------------------------------------------------------------------------
-- 3. Domain-Neutral Business Primitives (Address & Contact)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS addresses (
    id VARCHAR(64) PRIMARY KEY,
    street1 VARCHAR(255) NOT NULL,
    street2 VARCHAR(255),
    city VARCHAR(128) NOT NULL,
    state_or_province VARCHAR(128) NOT NULL,
    postal_code VARCHAR(32) NOT NULL,
    country_code VARCHAR(2) NOT NULL, -- ISO 3166-1 alpha-2
    type VARCHAR(64) NOT NULL DEFAULT 'headquarters',
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_addresses_tenant_id ON addresses(tenant_id);

CREATE TABLE IF NOT EXISTS contacts (
    id VARCHAR(64) PRIMARY KEY,
    first_name VARCHAR(128) NOT NULL,
    last_name VARCHAR(128) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(64),
    designation VARCHAR(128),
    preferred_channel VARCHAR(32) NOT NULL DEFAULT 'email',
    is_email_verified BOOLEAN NOT NULL DEFAULT false,
    is_phone_verified BOOLEAN NOT NULL DEFAULT false,
    tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_contacts_tenant_email ON contacts(tenant_id, email);
