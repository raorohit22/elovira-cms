-- Migration: 064_his_stock_management.sql
-- Module 42: Healthcare Stock Management & Sub-Store Ledger
-- Multi-Store Inventory, FEFO Batch Allocations, Transfers & Audit Adjustments

CREATE TABLE IF NOT EXISTS his_stock_levels (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  store_id VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  batch_number VARCHAR(128) NOT NULL,
  expiry_date DATE NOT NULL,
  quantity_on_hand INT NOT NULL DEFAULT 0,
  reserved_quantity INT NOT NULL DEFAULT 0,
  available_quantity INT NOT NULL DEFAULT 0,
  unit_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  min_reorder_level INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_stock_store_item_batch UNIQUE (tenant_id, store_id, item_code, batch_number)
);

CREATE TABLE IF NOT EXISTS his_stock_transactions (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  store_id VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  batch_number VARCHAR(128) NOT NULL,
  transaction_type VARCHAR(64) NOT NULL,
  quantity INT NOT NULL,
  reference_document_id VARCHAR(64),
  performed_by VARCHAR(64) NOT NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS his_stock_transfers (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  transfer_number VARCHAR(64) NOT NULL,
  source_store_id VARCHAR(64) NOT NULL,
  target_store_id VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  batch_number VARCHAR(128) NOT NULL,
  requested_qty INT NOT NULL,
  transferred_qty INT,
  status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
  requested_by VARCHAR(64) NOT NULL,
  dispatched_by VARCHAR(64),
  received_by VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_stock_transfer_num UNIQUE (tenant_id, transfer_number)
);

CREATE TABLE IF NOT EXISTS his_stock_adjustments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  store_id VARCHAR(64) NOT NULL,
  item_code VARCHAR(64) NOT NULL,
  batch_number VARCHAR(128) NOT NULL,
  system_quantity INT NOT NULL,
  physical_count_quantity INT NOT NULL,
  variance_quantity INT NOT NULL,
  adjustment_reason TEXT NOT NULL,
  audited_by VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RLS Enforcement
ALTER TABLE his_stock_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_stock_levels FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_stock_levels
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_stock_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_stock_transactions FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_stock_transactions
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_stock_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_stock_transfers FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_stock_transfers
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

ALTER TABLE his_stock_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_stock_adjustments FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy ON his_stock_adjustments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
