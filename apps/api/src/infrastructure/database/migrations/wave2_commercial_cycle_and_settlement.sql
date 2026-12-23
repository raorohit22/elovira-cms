-- ============================================================================
-- Migration: 013_wave2_commercial_cycle_and_settlement.sql
-- Description: Wave 2 Commercial Cycle, Procurement, Sales & Pricing Schemas
-- Enterprise Standard: Strict Multi-Tenant Row-Level Security (RLS) Isolation
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Pricing & Tax Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS prc_price_lists (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    price_list_name VARCHAR(128) NOT NULL,
    currency VARCHAR(16) NOT NULL DEFAULT 'USD',
    is_buying BOOLEAN DEFAULT FALSE,
    is_selling BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_prc_price_lists_tenant_name UNIQUE (tenant_id, price_list_name)
);
CREATE INDEX IF NOT EXISTS idx_prc_price_lists_tenant ON prc_price_lists (tenant_id);

CREATE TABLE IF NOT EXISTS prc_item_prices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    price_list_id VARCHAR(64) NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    uom_id VARCHAR(64) NOT NULL,
    rate NUMERIC(18, 4) NOT NULL CHECK (rate >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_prc_item_prices_tuple UNIQUE (tenant_id, price_list_id, item_id, uom_id)
);
CREATE INDEX IF NOT EXISTS idx_prc_item_prices_lookup ON prc_item_prices (tenant_id, price_list_id, item_id);

CREATE TABLE IF NOT EXISTS prc_tax_rules (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    tax_code VARCHAR(64) NOT NULL,
    tax_name VARCHAR(128) NOT NULL,
    tax_type VARCHAR(32) NOT NULL,
    rate_percent NUMERIC(8, 4) NOT NULL CHECK (rate_percent >= 0 AND rate_percent <= 100),
    account_code VARCHAR(64),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_prc_tax_rules_tenant_code UNIQUE (tenant_id, tax_code)
);
CREATE INDEX IF NOT EXISTS idx_prc_tax_rules_tenant ON prc_tax_rules (tenant_id);

-- ----------------------------------------------------------------------------
-- 2. Procurement Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS proc_suppliers (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    supplier_code VARCHAR(64) NOT NULL,
    supplier_name VARCHAR(128) NOT NULL,
    tax_id VARCHAR(64),
    default_payment_terms VARCHAR(64),
    currency VARCHAR(16) DEFAULT 'USD',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_proc_suppliers_tenant_code UNIQUE (tenant_id, supplier_code)
);
CREATE INDEX IF NOT EXISTS idx_proc_suppliers_tenant ON proc_suppliers (tenant_id);

CREATE TABLE IF NOT EXISTS proc_purchase_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    po_number VARCHAR(128) NOT NULL,
    supplier_id VARCHAR(64) NOT NULL,
    order_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(32) DEFAULT 'SUBMITTED',
    total_taxable NUMERIC(18, 4) DEFAULT 0,
    total_tax NUMERIC(18, 4) DEFAULT 0,
    grand_total NUMERIC(18, 4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_proc_po_tenant_number UNIQUE (tenant_id, po_number)
);
CREATE INDEX IF NOT EXISTS idx_proc_po_tenant ON proc_purchase_orders (tenant_id, order_date);

CREATE TABLE IF NOT EXISTS proc_goods_receipt_notes (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    grn_number VARCHAR(128) NOT NULL,
    purchase_order_id VARCHAR(64) NOT NULL,
    supplier_id VARCHAR(64) NOT NULL,
    warehouse_id VARCHAR(64) NOT NULL,
    receipt_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_proc_grn_tenant_number UNIQUE (tenant_id, grn_number)
);
CREATE INDEX IF NOT EXISTS idx_proc_grn_tenant ON proc_goods_receipt_notes (tenant_id, purchase_order_id);

CREATE TABLE IF NOT EXISTS proc_purchase_invoices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    invoice_number VARCHAR(128) NOT NULL,
    purchase_order_id VARCHAR(64) NOT NULL,
    supplier_id VARCHAR(64) NOT NULL,
    invoice_date TIMESTAMPTZ NOT NULL,
    due_date TIMESTAMPTZ NOT NULL,
    total_amount NUMERIC(18, 4) NOT NULL,
    status VARCHAR(32) DEFAULT 'APPROVED',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_proc_pi_tenant_number UNIQUE (tenant_id, invoice_number)
);
CREATE INDEX IF NOT EXISTS idx_proc_pi_tenant ON proc_purchase_invoices (tenant_id, supplier_id);

-- ----------------------------------------------------------------------------
-- 3. Commercial Sales Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS sales_customers (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    customer_code VARCHAR(64) NOT NULL,
    customer_name VARCHAR(128) NOT NULL,
    credit_limit NUMERIC(18, 4) DEFAULT 0 CHECK (credit_limit >= 0),
    current_outstanding NUMERIC(18, 4) DEFAULT 0,
    payment_terms VARCHAR(64),
    currency VARCHAR(16) DEFAULT 'USD',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_sales_customers_tenant_code UNIQUE (tenant_id, customer_code)
);
CREATE INDEX IF NOT EXISTS idx_sales_customers_tenant ON sales_customers (tenant_id);

CREATE TABLE IF NOT EXISTS sales_orders (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    so_number VARCHAR(128) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    order_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(32) DEFAULT 'CONFIRMED',
    total_taxable NUMERIC(18, 4) DEFAULT 0,
    total_tax NUMERIC(18, 4) DEFAULT 0,
    grand_total NUMERIC(18, 4) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_sales_so_tenant_number UNIQUE (tenant_id, so_number)
);
CREATE INDEX IF NOT EXISTS idx_sales_so_tenant ON sales_orders (tenant_id, customer_id);

CREATE TABLE IF NOT EXISTS sales_delivery_notes (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    delivery_number VARCHAR(128) NOT NULL,
    sales_order_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    warehouse_id VARCHAR(64) NOT NULL,
    delivery_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_sales_dn_tenant_number UNIQUE (tenant_id, delivery_number)
);
CREATE INDEX IF NOT EXISTS idx_sales_dn_tenant ON sales_delivery_notes (tenant_id, sales_order_id);

CREATE TABLE IF NOT EXISTS sales_invoices (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    invoice_number VARCHAR(128) NOT NULL,
    sales_order_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    invoice_date TIMESTAMPTZ NOT NULL,
    due_date TIMESTAMPTZ NOT NULL,
    total_amount NUMERIC(18, 4) NOT NULL,
    status VARCHAR(32) DEFAULT 'UNPAID',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_sales_inv_tenant_number UNIQUE (tenant_id, invoice_number)
);
CREATE INDEX IF NOT EXISTS idx_sales_inv_tenant ON sales_invoices (tenant_id, customer_id);

-- ----------------------------------------------------------------------------
-- 4. Multi-Tenant Row-Level Security (RLS) Policies
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    tbl text;
    wave2_tables text[] := ARRAY[
        'prc_price_lists',
        'prc_item_prices',
        'prc_tax_rules',
        'proc_suppliers',
        'proc_purchase_orders',
        'proc_goods_receipt_notes',
        'proc_purchase_invoices',
        'sales_customers',
        'sales_orders',
        'sales_delivery_notes',
        'sales_invoices'
    ];
BEGIN
    FOREACH tbl IN ARRAY wave2_tables
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I ' ||
            'FOR ALL ' ||
            'USING (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), '''')) ' ||
            'WITH CHECK (tenant_id = NULLIF(current_setting(''app.current_tenant_id'', true), ''''));',
            tbl
        );
    END LOOP;
END $$;
