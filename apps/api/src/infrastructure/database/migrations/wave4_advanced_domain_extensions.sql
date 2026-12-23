-- ============================================================================
-- Migration 015: Wave 4 Advanced Domain Extensions
-- Modules: Manufacturing MRP, CRM Pipeline, Support SLA
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Manufacturing: Workstations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mfg_workstations (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    workstation_name VARCHAR(255) NOT NULL,
    hour_rate NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    capacity INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mfg_workstations_tenant ON mfg_workstations(tenant_id);

-- ----------------------------------------------------------------------------
-- 2. Manufacturing: Bill of Materials (BOM)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mfg_boms (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    bom_number VARCHAR(128) NOT NULL,
    item_id VARCHAR(64) NOT NULL REFERENCES cat_items(id),
    quantity NUMERIC(15, 4) NOT NULL DEFAULT 1.0000,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    total_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mfg_bom_num UNIQUE (tenant_id, bom_number)
);

CREATE INDEX IF NOT EXISTS idx_mfg_boms_tenant ON mfg_boms(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mfg_boms_item ON mfg_boms(item_id);

-- ----------------------------------------------------------------------------
-- 3. Manufacturing: BOM Components & Scrap Factor
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mfg_bom_items (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    bom_id VARCHAR(64) NOT NULL REFERENCES mfg_boms(id) ON DELETE CASCADE,
    item_id VARCHAR(64) NOT NULL REFERENCES cat_items(id),
    qty_per_unit NUMERIC(15, 4) NOT NULL,
    scrap_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    cost_rate NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    line_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00
);

CREATE INDEX IF NOT EXISTS idx_mfg_bom_items_bom ON mfg_bom_items(bom_id);

-- ----------------------------------------------------------------------------
-- 4. Manufacturing: Production Work Orders
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mfg_work_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    work_order_number VARCHAR(128) NOT NULL,
    production_item_id VARCHAR(64) NOT NULL REFERENCES cat_items(id),
    bom_id VARCHAR(64) NOT NULL REFERENCES mfg_boms(id),
    qty_to_produce NUMERIC(15, 4) NOT NULL,
    produced_qty NUMERIC(15, 4) NOT NULL DEFAULT 0.0000,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    source_warehouse_id VARCHAR(64) NOT NULL REFERENCES inv_warehouses(id),
    target_warehouse_id VARCHAR(64) NOT NULL REFERENCES inv_warehouses(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mfg_wo_num UNIQUE (tenant_id, work_order_number)
);

CREATE INDEX IF NOT EXISTS idx_mfg_work_orders_tenant ON mfg_work_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mfg_work_orders_status ON mfg_work_orders(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 5. CRM: Leads
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crm_leads (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    lead_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(64),
    company VARCHAR(255),
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    source VARCHAR(32) NOT NULL DEFAULT 'WEBSITE',
    customer_id VARCHAR(64),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_leads_tenant ON crm_leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_crm_leads_status ON crm_leads(tenant_id, status);

-- ----------------------------------------------------------------------------
-- 6. CRM: Deals & Opportunities
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crm_deals (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    deal_name VARCHAR(255) NOT NULL,
    stage VARCHAR(32) NOT NULL DEFAULT 'PROSPECTING',
    deal_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    probability_percent NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
    weighted_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    expected_close_date DATE,
    lead_id VARCHAR(64),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_deals_tenant ON crm_deals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_stage ON crm_deals(tenant_id, stage);

-- ----------------------------------------------------------------------------
-- 7. Support: Service Level Agreements (SLA)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sup_slas (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    policy_name VARCHAR(255) NOT NULL,
    priority VARCHAR(32) NOT NULL,
    response_time_hours NUMERIC(6, 2) NOT NULL,
    resolution_time_hours NUMERIC(6, 2) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sup_slas_tenant ON sup_slas(tenant_id);

-- ----------------------------------------------------------------------------
-- 8. Support: Support Tickets
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sup_tickets (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    ticket_number VARCHAR(128) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    sla_id VARCHAR(64) REFERENCES sup_slas(id),
    response_by TIMESTAMPTZ NOT NULL,
    resolution_by TIMESTAMPTZ NOT NULL,
    first_responded_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    is_sla_breached BOOLEAN NOT NULL DEFAULT FALSE,
    breach_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sup_ticket_num UNIQUE (tenant_id, ticket_number)
);

CREATE INDEX IF NOT EXISTS idx_sup_tickets_tenant ON sup_tickets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_sup_tickets_status ON sup_tickets(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_sup_tickets_breach ON sup_tickets(tenant_id, is_sla_breached);

-- ----------------------------------------------------------------------------
-- 9. Support: Ticket Comments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sup_ticket_comments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    ticket_id VARCHAR(64) NOT NULL REFERENCES sup_tickets(id) ON DELETE CASCADE,
    author_id VARCHAR(64) NOT NULL,
    comment_text TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sup_ticket_comments_ticket ON sup_ticket_comments(ticket_id);

-- ----------------------------------------------------------------------------
-- Row-Level Security (RLS) Enforcement
-- ----------------------------------------------------------------------------
ALTER TABLE mfg_workstations ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfg_workstations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mfg_workstations_tenant_isolation ON mfg_workstations;
CREATE POLICY mfg_workstations_tenant_isolation ON mfg_workstations
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE mfg_boms ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfg_boms FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mfg_boms_tenant_isolation ON mfg_boms;
CREATE POLICY mfg_boms_tenant_isolation ON mfg_boms
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE mfg_bom_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfg_bom_items FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mfg_bom_items_tenant_isolation ON mfg_bom_items;
CREATE POLICY mfg_bom_items_tenant_isolation ON mfg_bom_items
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE mfg_work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfg_work_orders FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mfg_work_orders_tenant_isolation ON mfg_work_orders;
CREATE POLICY mfg_work_orders_tenant_isolation ON mfg_work_orders
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE crm_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_leads FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS crm_leads_tenant_isolation ON crm_leads;
CREATE POLICY crm_leads_tenant_isolation ON crm_leads
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_deals FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS crm_deals_tenant_isolation ON crm_deals;
CREATE POLICY crm_deals_tenant_isolation ON crm_deals
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE sup_slas ENABLE ROW LEVEL SECURITY;
ALTER TABLE sup_slas FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sup_slas_tenant_isolation ON sup_slas;
CREATE POLICY sup_slas_tenant_isolation ON sup_slas
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE sup_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE sup_tickets FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sup_tickets_tenant_isolation ON sup_tickets;
CREATE POLICY sup_tickets_tenant_isolation ON sup_tickets
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE sup_ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sup_ticket_comments FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS sup_ticket_comments_tenant_isolation ON sup_ticket_comments;
CREATE POLICY sup_ticket_comments_tenant_isolation ON sup_ticket_comments
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
