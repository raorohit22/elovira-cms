-- ============================================================================
-- Migration 019: Subcontracting & Outside Job-Work Processing
-- ============================================================================
-- Upstream Reference: ERPNext Subcontracting Module
-- Tracks raw materials supplied to external vendors, material transfers,
-- finished goods receipt with consumption, and composite inventory valuation.
-- ============================================================================

CREATE TABLE IF NOT EXISTS subcontracting_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    sco_number VARCHAR(64) NOT NULL,
    supplier_id VARCHAR(64) NOT NULL,
    finished_item_id VARCHAR(64) NOT NULL,
    bom_id VARCHAR(64) NOT NULL,
    qty_to_produce NUMERIC(15, 4) NOT NULL,
    service_rate NUMERIC(15, 4) NOT NULL,
    total_service_amount NUMERIC(15, 4) NOT NULL,
    source_warehouse_id VARCHAR(64) NOT NULL,
    vendor_warehouse_id VARCHAR(64) NOT NULL,
    target_warehouse_id VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sco_tenant_status ON subcontracting_orders (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_sco_supplier ON subcontracting_orders (tenant_id, supplier_id);

CREATE TABLE IF NOT EXISTS subcontracting_order_supplied_items (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    sco_id VARCHAR(64) NOT NULL REFERENCES subcontracting_orders(id) ON DELETE CASCADE,
    raw_item_id VARCHAR(64) NOT NULL,
    required_qty NUMERIC(15, 4) NOT NULL,
    dispatched_qty NUMERIC(15, 4) NOT NULL DEFAULT 0,
    consumed_qty NUMERIC(15, 4) NOT NULL DEFAULT 0,
    unit_cost NUMERIC(15, 4) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sco_items_sco_id ON subcontracting_order_supplied_items (sco_id);

CREATE TABLE IF NOT EXISTS subcontracting_receipts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    scr_number VARCHAR(64) NOT NULL,
    sco_id VARCHAR(64) NOT NULL REFERENCES subcontracting_orders(id),
    supplier_id VARCHAR(64) NOT NULL,
    received_qty NUMERIC(15, 4) NOT NULL,
    accepted_qty NUMERIC(15, 4) NOT NULL,
    rejected_qty NUMERIC(15, 4) NOT NULL DEFAULT 0,
    service_cost NUMERIC(15, 4) NOT NULL,
    raw_material_cost NUMERIC(15, 4) NOT NULL,
    total_valuation_cost NUMERIC(15, 4) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scr_tenant ON subcontracting_receipts (tenant_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE subcontracting_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcontracting_orders FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subcontracting_orders_tenant_isolation ON subcontracting_orders;
CREATE POLICY subcontracting_orders_tenant_isolation ON subcontracting_orders
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE subcontracting_order_supplied_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcontracting_order_supplied_items FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subcontracting_order_supplied_items_tenant_isolation ON subcontracting_order_supplied_items;
CREATE POLICY subcontracting_order_supplied_items_tenant_isolation ON subcontracting_order_supplied_items
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE subcontracting_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcontracting_receipts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS subcontracting_receipts_tenant_isolation ON subcontracting_receipts;
CREATE POLICY subcontracting_receipts_tenant_isolation ON subcontracting_receipts
    FOR ALL USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));
