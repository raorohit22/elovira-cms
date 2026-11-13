-- ============================================================================
-- Migration 054: Enterprise Hospital Information System (HIS)
-- Module 30: Accounts Payable & 3-Way Supply Chain Matching
-- ============================================================================
-- Description:
-- Establishes medical supplier bills, 3-way matching tolerance checks (PO, GRN, Bill),
-- payment release vouchers, and debit notes for returned pharmaceuticals.
--
-- Guaranteed Security:
-- 100% of tables have ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
-- ============================================================================

-- 1. Vendor Bills Ledger
CREATE TABLE IF NOT EXISTS his_vendor_bills (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  vendor_id VARCHAR(64) NOT NULL,
  vendor_name VARCHAR(255) NOT NULL,
  bill_number VARCHAR(128) NOT NULL,
  purchase_order_id VARCHAR(64),
  goods_receipt_note_id VARCHAR(64),
  bill_date DATE NOT NULL,
  due_date DATE NOT NULL,
  subtotal_amount NUMERIC(14, 2) NOT NULL,
  tax_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  total_amount NUMERIC(14, 2) NOT NULL,
  paid_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
  balance_due NUMERIC(14, 2) NOT NULL,
  match_status VARCHAR(32) NOT NULL DEFAULT 'NO_PO',
  match_discrepancy_notes TEXT,
  payment_status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
  approved_by VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_vendor_bills_tenant_vendor
  ON his_vendor_bills(tenant_id, vendor_id);
CREATE INDEX IF NOT EXISTS idx_his_vendor_bills_tenant_status
  ON his_vendor_bills(tenant_id, payment_status);

ALTER TABLE his_vendor_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_vendor_bills FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_vendor_bills
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 2. Vendor Payment Disbursement Records
CREATE TABLE IF NOT EXISTS his_vendor_payments (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  vendor_bill_id VARCHAR(64) NOT NULL REFERENCES his_vendor_bills(id) ON DELETE CASCADE,
  vendor_id VARCHAR(64) NOT NULL,
  payment_voucher_number VARCHAR(128) NOT NULL UNIQUE,
  amount_paid NUMERIC(14, 2) NOT NULL,
  payment_mode VARCHAR(64) NOT NULL,
  transaction_ref VARCHAR(128) NOT NULL,
  bank_account_id VARCHAR(64),
  paid_by VARCHAR(128) NOT NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_vendor_pay_tenant_bill
  ON his_vendor_payments(tenant_id, vendor_bill_id);

ALTER TABLE his_vendor_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_vendor_payments FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_vendor_payments
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));

-- 3. Supplier Debit Notes
CREATE TABLE IF NOT EXISTS his_debit_notes (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL,
  vendor_bill_id VARCHAR(64) NOT NULL REFERENCES his_vendor_bills(id) ON DELETE CASCADE,
  vendor_id VARCHAR(64) NOT NULL,
  debit_note_number VARCHAR(128) NOT NULL UNIQUE,
  amount NUMERIC(14, 2) NOT NULL,
  reason VARCHAR(64) NOT NULL,
  item_details TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'ISSUED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_his_debit_notes_tenant_bill
  ON his_debit_notes(tenant_id, vendor_bill_id);

ALTER TABLE his_debit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE his_debit_notes FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON his_debit_notes
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id', true));
