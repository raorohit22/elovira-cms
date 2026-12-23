-- ============================================================================
-- Migration: 012_wave1_core_commerce_and_inventory.sql
-- Description: Wave 1 Core Commerce, Inventory Valuation & General Ledger Schemas
-- Enterprise Standard: Strict Multi-Tenant Row-Level Security (RLS) Isolation
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Catalog Master Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS cat_uoms (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    uom_code VARCHAR(32) NOT NULL,
    uom_name VARCHAR(128) NOT NULL,
    is_integer BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_cat_uoms_tenant_code UNIQUE (tenant_id, uom_code)
);
CREATE INDEX IF NOT EXISTS idx_cat_uoms_tenant ON cat_uoms (tenant_id);

CREATE TABLE IF NOT EXISTS cat_uom_conversions (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    from_uom_id VARCHAR(64) NOT NULL,
    to_uom_id VARCHAR(64) NOT NULL,
    conversion_factor NUMERIC(18, 6) NOT NULL CHECK (conversion_factor > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cat_uom_conv_tenant ON cat_uom_conversions (tenant_id, from_uom_id, to_uom_id);

CREATE TABLE IF NOT EXISTS cat_categories (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    category_code VARCHAR(64) NOT NULL,
    category_name VARCHAR(128) NOT NULL,
    parent_category_id VARCHAR(64),
    is_group BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_cat_categories_tenant_code UNIQUE (tenant_id, category_code)
);
CREATE INDEX IF NOT EXISTS idx_cat_categories_tenant ON cat_categories (tenant_id);

CREATE TABLE IF NOT EXISTS cat_items (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    item_code VARCHAR(64) NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    category_id VARCHAR(64),
    default_uom_id VARCHAR(64) NOT NULL,
    is_stock_item BOOLEAN DEFAULT TRUE,
    valuation_method VARCHAR(32) DEFAULT 'MOVING_AVERAGE',
    standard_rate NUMERIC(18, 4) DEFAULT 0 CHECK (standard_rate >= 0),
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_cat_items_tenant_code UNIQUE (tenant_id, item_code)
);
CREATE INDEX IF NOT EXISTS idx_cat_items_tenant_code ON cat_items (tenant_id, item_code);

CREATE TABLE IF NOT EXISTS cat_barcodes (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    barcode VARCHAR(128) NOT NULL,
    barcode_type VARCHAR(32) DEFAULT 'EAN13',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_cat_barcodes_tenant_barcode UNIQUE (tenant_id, barcode)
);
CREATE INDEX IF NOT EXISTS idx_cat_barcodes_tenant_item ON cat_barcodes (tenant_id, item_id);

-- ----------------------------------------------------------------------------
-- 2. Inventory & Stock Valuation Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS inv_warehouses (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    warehouse_code VARCHAR(64) NOT NULL,
    warehouse_name VARCHAR(128) NOT NULL,
    parent_warehouse_id VARCHAR(64),
    is_group BOOLEAN DEFAULT FALSE,
    account_code VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_inv_warehouses_tenant_code UNIQUE (tenant_id, warehouse_code)
);
CREATE INDEX IF NOT EXISTS idx_inv_warehouses_tenant ON inv_warehouses (tenant_id);

CREATE TABLE IF NOT EXISTS inv_stock_ledger_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    warehouse_id VARCHAR(64) NOT NULL,
    posting_date TIMESTAMPTZ NOT NULL,
    voucher_type VARCHAR(32) NOT NULL,
    voucher_no VARCHAR(128) NOT NULL,
    actual_qty NUMERIC(18, 4) NOT NULL,
    incoming_rate NUMERIC(18, 4) DEFAULT 0,
    valuation_rate NUMERIC(18, 4) NOT NULL,
    stock_value_difference NUMERIC(18, 4) NOT NULL,
    qty_after_transaction NUMERIC(18, 4) NOT NULL,
    batch_no VARCHAR(64),
    serial_no VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inv_sle_tenant_item_wh ON inv_stock_ledger_entries (tenant_id, warehouse_id, item_id, posting_date);

CREATE TABLE IF NOT EXISTS inv_stock_balances (
    tenant_id VARCHAR(64) NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    warehouse_id VARCHAR(64) NOT NULL,
    current_qty NUMERIC(18, 4) NOT NULL DEFAULT 0,
    current_valuation_rate NUMERIC(18, 4) NOT NULL DEFAULT 0,
    total_stock_value NUMERIC(18, 4) NOT NULL DEFAULT 0,
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (tenant_id, item_id, warehouse_id)
);

-- ----------------------------------------------------------------------------
-- 3. Accounting & General Ledger Schemas
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS acc_fiscal_years (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    year_name VARCHAR(64) NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    is_closed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_acc_fy_tenant_name UNIQUE (tenant_id, year_name)
);
CREATE INDEX IF NOT EXISTS idx_acc_fy_tenant ON acc_fiscal_years (tenant_id);

CREATE TABLE IF NOT EXISTS acc_accounts (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    account_number VARCHAR(64) NOT NULL,
    account_name VARCHAR(128) NOT NULL,
    root_type VARCHAR(32) NOT NULL,
    parent_account_id VARCHAR(64),
    is_group BOOLEAN DEFAULT FALSE,
    currency VARCHAR(16) DEFAULT 'USD',
    balance NUMERIC(18, 4) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_acc_accounts_tenant_num UNIQUE (tenant_id, account_number)
);
CREATE INDEX IF NOT EXISTS idx_acc_accounts_tenant ON acc_accounts (tenant_id);

CREATE TABLE IF NOT EXISTS acc_journal_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    voucher_no VARCHAR(128) NOT NULL,
    posting_date TIMESTAMPTZ NOT NULL,
    fiscal_year_id VARCHAR(64) NOT NULL,
    status VARCHAR(32) DEFAULT 'SUBMITTED',
    total_debit NUMERIC(18, 4) NOT NULL,
    total_credit NUMERIC(18, 4) NOT NULL,
    user_remark TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_acc_je_tenant_voucher UNIQUE (tenant_id, voucher_no)
);
CREATE INDEX IF NOT EXISTS idx_acc_je_tenant_date ON acc_journal_entries (tenant_id, posting_date);

CREATE TABLE IF NOT EXISTS acc_journal_entry_lines (
    id VARCHAR(64) PRIMARY KEY,
    journal_entry_id VARCHAR(64) NOT NULL,
    account_id VARCHAR(64) NOT NULL,
    party_type VARCHAR(64),
    party_id VARCHAR(64),
    debit_amount NUMERIC(18, 4) DEFAULT 0,
    credit_amount NUMERIC(18, 4) DEFAULT 0,
    user_remark TEXT
);
CREATE INDEX IF NOT EXISTS idx_acc_jel_entry ON acc_journal_entry_lines (journal_entry_id);

CREATE TABLE IF NOT EXISTS acc_gl_entries (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    posting_date TIMESTAMPTZ NOT NULL,
    account_id VARCHAR(64) NOT NULL,
    voucher_type VARCHAR(64) NOT NULL,
    voucher_no VARCHAR(128) NOT NULL,
    debit NUMERIC(18, 4) DEFAULT 0,
    credit NUMERIC(18, 4) DEFAULT 0,
    fiscal_year_id VARCHAR(64) NOT NULL,
    is_cancelled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_acc_gl_tenant_acc_date ON acc_gl_entries (tenant_id, account_id, posting_date);

-- ----------------------------------------------------------------------------
-- 4. Multi-Tenant Row-Level Security (RLS) Policies
-- ----------------------------------------------------------------------------

DO $$
DECLARE
    tbl text;
    wave1_tables text[] := ARRAY[
        'cat_uoms',
        'cat_uom_conversions',
        'cat_categories',
        'cat_items',
        'cat_barcodes',
        'inv_warehouses',
        'inv_stock_ledger_entries',
        'inv_stock_balances',
        'acc_fiscal_years',
        'acc_accounts',
        'acc_journal_entries',
        'acc_gl_entries'
    ];
BEGIN
    FOREACH tbl IN ARRAY wave1_tables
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
